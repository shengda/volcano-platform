// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {GroupManager} from "./GroupManager.sol";
import {IPolicy} from "../interfaces/IPolicy.sol";
import {ISafe} from "../interfaces/ISafe.sol";
import {MulticallUpgradeable} from "@openzeppelin/contracts-upgradeable/utils/MulticallUpgradeable.sol";
import {Context} from "@openzeppelin/contracts/utils/Context.sol";
import {GEBoolLib} from "../lib/GEBoolLib.sol";
import {SafeTypes} from "../lib/SafeTypes.sol";
import {PolicyTypes} from "../lib/PolicyTypes.sol";
import {MultiSendDecoderLib} from "../lib/MultiSendDecoderLib.sol";
import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";

/**
 * PolicyManager - entry point for interaction between delegates and policy owners.
 * @dev Provides the necessary functions and mechanisms to manage delegates, groups of delegates, access control, and policy execution.
 * Tt is added as a module to the Safe contract, which allows the Safe contract to interact with the PolicyManager contract.
 */
contract PolicyManager is Initializable, GroupManager, MulticallUpgradeable {
  using GEBoolLib for GEBoolLib.Bool;

  // groupId => hash(IPolicy[])
  mapping(bytes32 => bytes32) public groupPolicyAccess;

  // delegateTxHash => completed. This keeps track of completed transaction hashes to prevent replays.
  // typically, we can use nonces, but that would essentially stuck some sender transactions until the
  // nonced transaction is executed. To prevent this, we keep track of already completed txn hashes.
  mapping(bytes32 => GEBoolLib.Bool) private completedTransactions;

  struct DelegateTx {
    ISafe safe;
    address delegate;
    bytes32 groupId;
    // gas optimisation: instead of storing a list of policies in the storage, callers must provide the list of policies that will be checked against groupPolicyAccess
    IPolicy[] policies;
    bytes policyProof;
    PolicyTypes.Action action;
    // We allow passing the delegate signature directly here, so that anyone can submit the transaction. Not just the delegate
    bytes delegateSignature;
    // We pass in the owner signature(s) directly here instead of the policy proof for the case of batch transactions via multisend
    bytes ownerSignatures;
  }

  error InvalidGroupPolicyAccess(bytes32 groupId, bytes32 policyAccessHash);
  error InvalidDelegate();
  error InvalidGroup(bytes32 groupId);
  error PolicyTxRejected(
    address safe,
    address delegate,
    bytes32 groupId,
    IPolicy[] policies,
    bytes[] policyProofs,
    PolicyTypes.Action action
  );
  error DuplicateTransactionDetected(bytes32 transactionHash);
  error PoliciesNotSorted();
  error ProofMismatch();

  event GroupPolicyAccessSet(
    bytes32 indexed groupId,
    bytes32 indexed policyAccessHash,
    IPolicy[] policies
  );

  error PoliciesTooLarge();

  event DelegateTxExecutionSuccess(
    address indexed safe,
    address indexed delegate,
    bytes32 indexed delegateTxHash
  );

  event DelegateTxExecutionFailure(
    address indexed safe,
    address indexed delegate,
    bytes32 indexed delegateTxHash
  );

  uint8 public constant MAX_POLICIES = type(uint8).max;
  bytes32 public constant DOMAIN_SEPARATOR_TYPEHASH =
    SignatureValidatorLib.DOMAIN_SEPARATOR_TYPEHASH;
  bytes32 public constant DELEGATE_TX_TYPEHASH =
    SignatureValidatorLib.DELEGATE_TX_TYPEHASH;
  address private constant MULTISEND =
    0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761;

  /// @custom:oz-upgrades-unsafe-allow constructor
  constructor() {
    _disableInitializers();
  }

  function initialize(address _owner) public initializer {
    __GroupManager_init(_owner);
  }

  function isPolicyAddressSorted(
    IPolicy[] calldata policies
  ) public pure returns (bool) {
    uint256 policiesLength = policies.length;
    if (policiesLength <= 1) {
      return true;
    }
    for (uint256 i = 1; i < policiesLength; ) {
      if (policies[i] < policies[i - 1]) {
        return false;
      }
      unchecked {
        ++i;
      }
    }
    return true;
  }

  function computePolicyHash(
    IPolicy[] calldata policies
  ) public pure returns (bytes32) {
    return keccak256(abi.encode(policies));
  }

  function generateDelegateTxHash(
    address safe,
    address delegate,
    bytes32 groupId,
    PolicyTypes.Action calldata action
  ) public view returns (bytes32) {
    return
      SignatureValidatorLib._generateDelegateTxHash(
        safe,
        delegate,
        groupId,
        action,
        address(this)
      );
  }

  /**
   * @notice Enables a specific module for the contract
   * @dev Calls the `enableModule` function on the ISafe interface, enabling the specified module. Only callable by authorized entities.
   * due to how proxies + delegatecall work, have to send this to implementation address, and specify the proxyAddress to enable
   */
  function enable(address _moduleAddress) external {
    ISafe(address(this)).enableModule(_moduleAddress);
  }

  /**
   * @notice Adds policy access for a group. Deactivates policy access if no policies are provided.
   * @dev Each group can have one set of policies attached at a time. Only the group editor can add policies to the group.
   * @param groupId The unique identifier of the group
   * @param policies An array of Policy contracts to grant access to the group
   */
  function addGroupPolicyAccess(
    bytes32 groupId,
    IPolicy[] calldata policies
  ) external whenNotPaused {
    _verifySenderIsGroupEditor(groupId, msg.sender);
    if (policies.length == 0) {
      _deactivateGroupPolicyAccess(groupId, policies);
      return;
    } else if (!isPolicyAddressSorted(policies)) {
      revert PoliciesNotSorted();
    }
    _addGroupPolicyAccess(groupId, policies);
  }

  /**
   * @notice Executes a transaction on behalf of a delegate using a specified policy
   * @dev Validates delegate access and policy compliance before executing the transaction. Ensures that the delegate has the necessary permissions and that the transaction adheres to the specified policy.
   * @param delegateTx The DelegateTx struct containing the transaction details
   */
  function executeDelegateTx(
    DelegateTx calldata delegateTx
  ) external whenNotPaused {
    // ensure that the delegate is not the null address
    if (delegateTx.delegate == address(0)) {
      revert InvalidDelegate();
    }
    // ensure the groupId is valid and exists
    if (
      delegateTx.groupId == bytes32(0) ||
      groupPolicyAccess[delegateTx.groupId] == bytes32(0)
    ) {
      revert InvalidGroup(delegateTx.groupId);
    }

    if (!isPolicyAddressSorted(delegateTx.policies)) {
      revert PoliciesNotSorted();
    }
    bytes32 delegateTxHash = generateDelegateTxHash(
      address(delegateTx.safe),
      delegateTx.delegate,
      delegateTx.groupId,
      delegateTx.action
    );
    _verifyTransactionNotBeenCompletedBefore(delegateTxHash);
    _validateDelegateHasAccessToSafe(
      delegateTx.groupId,
      delegateTx.delegate,
      address(delegateTx.safe)
    );
    if (msg.sender != delegateTx.delegate) {
      // If the sender is the delegate, we don't need to validate the signature
      // as the delegate is the one sending the transaction
      SignatureValidatorLib._validateDelegateSignature(
        delegateTx.delegate,
        delegateTxHash,
        delegateTx.delegateSignature
      );
    }
    uint8 approvals = _validateTxWithPolicies(delegateTx);
    SignatureValidatorLib._validateOwnerSignatures(
      address(delegateTx.safe),
      approvals,
      delegateTxHash,
      delegateTx.ownerSignatures
    );
    completedTransactions[delegateTxHash] = GEBoolLib.Bool.True;
    bool success = delegateTx.safe.execTransactionFromModule(
      delegateTx.action.transaction.to,
      delegateTx.action.transaction.value,
      delegateTx.action.transaction.data,
      delegateTx.action.transaction.operation
    );
    if (success) {
      emit DelegateTxExecutionSuccess(
        address(delegateTx.safe),
        delegateTx.delegate,
        delegateTxHash
      );
    } else {
      emit DelegateTxExecutionFailure(
        address(delegateTx.safe),
        delegateTx.delegate,
        delegateTxHash
      );
    }
  }

  function _validateTxWithPolicies(
    DelegateTx calldata delegateTx
  ) internal returns (uint8 approvals) {
    if (delegateTx.action.transaction.to == MULTISEND) {
      // 4 bytes is the function selector, 32 bytes is for the location of the actual data, then 32 bytes for the
      // length  (https://docs.soliditylang.org/en/latest/abi-spec.html)
      uint256 offset = 68; // position in the byte array
      uint256 transactionCounter = 0; // which transaction is this
      bytes[][] memory proofs = abi.decode(delegateTx.policyProof, (bytes[][]));
      while (offset < delegateTx.action.transaction.data.length) {
        // due to different types of padding there's some space left over in the end
        if (delegateTx.action.transaction.data.length - offset < 85) {
          break;
        }
        MultiSendDecoderLib.MultiSendSingleDecoded
          memory decoded = MultiSendDecoderLib._decodeSingleTransaction(
            offset,
            delegateTx.action.transaction.data
          );
        PolicyTypes.Action memory childAction;
        childAction.transaction = SafeTypes.Tx({
          to: decoded.to,
          data: decoded.data,
          value: decoded.value,
          operation: SafeTypes.Operation(decoded.operation)
        });
        childAction.transactionIndex = delegateTx.action.transactionIndex;

        uint8 childApprovals = _validateSingleTxWithPolicies(
          address(delegateTx.safe),
          delegateTx.delegate,
          delegateTx.groupId,
          delegateTx.policies,
          proofs[transactionCounter],
          childAction
        );
        // Child output cannot be SKIPPED. It must be ALLOWED here.
        if (childApprovals > approvals) {
          approvals = childApprovals;
        }
        offset += 85 + decoded.data.length;
        transactionCounter++;
      }

      return approvals;
    } else {
      bytes[] memory proofs = abi.decode(delegateTx.policyProof, (bytes[]));
      return
        _validateSingleTxWithPolicies(
          address(delegateTx.safe),
          delegateTx.delegate,
          delegateTx.groupId,
          delegateTx.policies,
          proofs,
          delegateTx.action
        );
    }
  }

  // The overall output action cannot be Skipped, so we only need to return approvals.
  function _validateSingleTxWithPolicies(
    address safe,
    address delegate,
    bytes32 groupId,
    IPolicy[] calldata policies,
    bytes[] memory policyProofs, // we expect policyProofs to be the same length as policyAccess otherwise it will revert
    PolicyTypes.Action memory action
  ) internal returns (uint8 approvals) {
    if (policies.length != policyProofs.length) {
      revert ProofMismatch();
    }
    _verifyGroupHasPolicyAccess(groupId, computePolicyHash(policies));

    // prevent overflow
    uint256 policiesLength = policies.length;
    if (policiesLength >= MAX_POLICIES) {
      revert PoliciesTooLarge();
    }
    bool allowed = false;
    for (uint8 i = 0; i < policiesLength; ) {
      IPolicy policy = policies[i];
      PolicyTypes.ValidatePolicyTx memory validatePolicyTxParam = PolicyTypes
        .ValidatePolicyTx(safe, delegate, groupId, action, policyProofs[i]);
      PolicyTypes.PolicyOutput memory policyOutput = policy.validatePolicyTx(
        validatePolicyTxParam
      );
      if (policyOutput.action == PolicyTypes.PolicyAction.Allowed) {
        allowed = true;
        if (policyOutput.approvals > approvals) {
          approvals = policyOutput.approvals;
        }
      }
      unchecked {
        ++i;
      }
    }
    // If all policies skips, we reject.
    if (!allowed) {
      revert PolicyTxRejected(
        safe,
        delegate,
        groupId,
        policies,
        policyProofs,
        action
      );
    }
    return approvals;
  }

  function _addGroupPolicyAccess(
    bytes32 groupId,
    IPolicy[] calldata policies
  ) internal {
    bytes32 policyAccessHash = computePolicyHash(policies);
    groupPolicyAccess[groupId] = policyAccessHash;
    emit GroupPolicyAccessSet(groupId, policyAccessHash, policies);
  }

  function _deactivateGroupPolicyAccess(
    bytes32 groupId,
    IPolicy[] calldata policies
  ) internal {
    groupPolicyAccess[groupId] = PolicyTypes.DEACTIVATED_VALUE;
    emit GroupPolicyAccessSet(groupId, PolicyTypes.DEACTIVATED_VALUE, policies);
  }

  function _validateDelegateHasAccessToSafe(
    bytes32 groupId,
    address delegate,
    address safe
  ) internal view {
    _verifyDelegateGroupInclusion(groupId, delegate);
    _verifyGroupHasSafeAccess(groupId, safe);
  }

  function _verifyGroupHasPolicyAccess(
    bytes32 groupId,
    bytes32 policyAccessHash
  ) internal view {
    if (
      groupPolicyAccess[groupId] != policyAccessHash ||
      policyAccessHash == PolicyTypes.DEACTIVATED_VALUE || // even though it is technically impossible that someone could potentially
      // pass in a value for policies that could equal a deactivated value or have ownership, we should still attempt to protect against it.
      policyAccessHash == PolicyTypes.EMPTY
    ) {
      revert InvalidGroupPolicyAccess(groupId, policyAccessHash);
    }
  }

  function _verifyTransactionNotBeenCompletedBefore(
    bytes32 transferHash
  ) internal view {
    if (completedTransactions[transferHash].isTrue()) {
      revert DuplicateTransactionDetected(transferHash);
    }
  }
}
