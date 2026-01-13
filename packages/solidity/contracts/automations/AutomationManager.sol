// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {ERC165} from "@openzeppelin/contracts/utils/introspection/ERC165.sol";
import {IERC1271} from "@openzeppelin/contracts/interfaces/IERC1271.sol";
import {GEBoolLib} from "../lib/GEBoolLib.sol";
import {SafeTypes} from "../lib/SafeTypes.sol";
import {GelatoTypes} from "../lib/GelatoTypes.sol";
import {GelatoSafeModule} from "./GelatoSafeModule.sol";
import {ISafe} from "../interfaces/ISafe.sol";
import {TriggerResolverLib} from "../lib/TriggerResolverLib.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {SignatureValidatorLib} from "../lib/SignatureValidatorLib.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

import "@openzeppelin/contracts/utils/Strings.sol";

contract AutomationManager is
  Ownable2Step,
  GelatoSafeModule,
  ReentrancyGuard,
  Pausable,
  ERC165,
  IERC1271
{
  using ECDSA for bytes32;

  // safe => automationNonce
  mapping(address safe => uint256 automationNonce) public automationNonces;

  // safe => automationNonce => Automation
  mapping(address safe => mapping(uint256 automationNonce => Automation))
    public automations;

  // pendingTxHash => status
  mapping(bytes32 pendingTxHash => GEBoolLib.Bool status)
    private pendingTransactions;

  // secretSigner address to allow updating API keys stored in gelato
  address public secretSigner;

  // automationSigner address to sign offchain automation transactions
  address public automationSigner;

  struct TriggerResolver {
    address resolver;
    bytes triggerArgs;
  }

  struct Automation {
    GEBoolLib.Bool status;
    bool approvalRequired;
    bytes32 taskId;
    uint256 transactionIndex;
    uint256 maxExecutions;
    uint256 deadline;
    mapping(address => bool) approvers;
    bytes32 automationHash;
  }

  struct AutomationRequest {
    SafeTypes.Tx transaction;
    TriggerResolverLib.TriggerResolverNode[] triggerResolverTree;
    GelatoTypes.ModuleData moduleData;
    uint256 maxExecutions;
    uint256 deadline;
    address[] approvers;
    address feeToken;
  }

  struct OffchainAutomationRequest {
    string offchainFunctionHash;
    string transactionGenerator;
    string transactionArgs;
    string resolverTreeArgs;
    GelatoTypes.ModuleData moduleData;
    uint256 maxExecutions;
    uint256 deadline;
    address[] approvers;
    address feeToken;
  }

  event AutomationCreated(
    address indexed safe,
    bytes32 indexed taskId,
    bool indexed isOnchain,
    string offchainFunctionHash,
    uint256 automationNonce
  );

  event AutomationExecuted(
    address indexed safe,
    bytes32 indexed taskId,
    uint256 indexed automationNonce,
    uint256 transactionIndex
  );

  event AutomationPending(
    address indexed safe,
    bytes32 indexed taskId,
    bytes32 indexed pendingTxHash,
    uint256 automationNonce,
    uint256 transactionIndex
  );

  event AutomationCancelled(
    address indexed safe,
    bytes32 indexed taskId,
    uint256 indexed automationNonce
  );

  event AutomationPaused(
    address indexed safe,
    bytes32 indexed taskId,
    uint256 indexed automationNonce
  );

  event AutomationUnpaused(
    address indexed safe,
    bytes32 indexed taskId,
    uint256 indexed automationNonce
  );

  error InvalidSigners(address signer);
  error AutomationAlreadyCreated(
    address safe,
    uint256 automationNonce,
    bytes32 taskId
  );
  error ResolverModuleNotEnabled();
  error Web3ModuleNotEnabled();
  error ModuleDataArgsMismatch(
    uint256 moduleDataArgsLength,
    uint256 moduleDataModulesLength
  );
  error AutomationExecutionFailed(
    address safe,
    bytes32 taskId,
    uint256 automationNonce,
    uint256 transactionIndex
  );

  error AutomationCancelFailed(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error AutomationPauseFailed(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error AutomationNotPaused(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error AutomationUnpauseFailed(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error AutomationInactive(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error InvalidAutomationHash(
    address safe,
    bytes32 taskId,
    uint256 automationNonce
  );
  error NotApprover(address safe, bytes32 taskId, uint256 automationNonce);
  error AutomationNotPending(
    address safe,
    bytes32 pendingTxHash,
    uint256 automationNonce
  );
  error InvalidSigner();

  constructor(
    address _automate,
    // trusted signer is the one who can update the API keys per task Id
    // we need to be able to set secrets per task, so as to run off chain logic with secrets
    // without exposing them to anyone
    address _secretSigner,
    // automationSigner address to sign offchain automation transactions
    address _automationSigner,
    // the owner can update the trusted secrets signer
    address _owner
  )
    GelatoSafeModule(_automate)
    // construct with Ownable instead of Ownable2Step to fix errors
    Ownable(_owner)
  {
    if (_secretSigner == address(0) || _automationSigner == address(0)) {
      revert InvalidSigners(_secretSigner);
    }

    secretSigner = _secretSigner;
    automationSigner = _automationSigner;
  }

  function createAutomation(
    AutomationRequest calldata _request
  ) external whenNotPaused returns (bytes32 taskId) {
    uint256 automationNonce = automationNonces[msg.sender];
    if (
      automations[msg.sender][automationNonce].status !=
      GEBoolLib.Bool.Undefined
    ) {
      revert AutomationAlreadyCreated(msg.sender, automationNonce, taskId);
    }

    if (_request.moduleData.modules[0] != GelatoTypes.Module.RESOLVER) {
      revert ResolverModuleNotEnabled();
    }

    if (_request.moduleData.args.length != _request.moduleData.modules.length) {
      revert ModuleDataArgsMismatch(
        _request.moduleData.args.length,
        _request.moduleData.modules.length
      );
    }

    Automation storage automation = automations[msg.sender][automationNonce];
    automation.status = GEBoolLib.Bool.True;
    automation.maxExecutions = _request.maxExecutions;
    automation.deadline = _request.deadline;
    automation.automationHash = getAutomationHash(
      msg.sender,
      automationNonce,
      _request.transaction
    );
    uint256 approversLength = _request.approvers.length;
    if (approversLength > 0) {
      automation.approvalRequired = true;
      for (uint256 i = 0; i < approversLength; ) {
        automation.approvers[_request.approvers[i]] = true;
        unchecked {
          ++i;
        }
      }
    }
    automationNonces[msg.sender]++;

    GelatoTypes.ModuleData
      memory updatedModuleData = getUpdatedWeb3FunctionArgDataOnchain(
        _request,
        automationNonce,
        msg.sender
      );

    taskId = _createTask(
      address(this),
      abi.encodePacked(this.executeAutomation.selector),
      updatedModuleData,
      _request.feeToken
    );
    automation.taskId = taskId;

    emit AutomationCreated({
      safe: msg.sender,
      taskId: taskId,
      isOnchain: true,
      offchainFunctionHash: "",
      automationNonce: automationNonce
    });
  }

  // pause and unpause by owner in case of emergency
  function pause() external whenNotPaused onlyOwner {
    _pause();
  }

  function unpause() external whenPaused onlyOwner {
    _unpause();
  }

  function getUpdatedWeb3FunctionArgDataOnchain(
    AutomationRequest calldata _request,
    uint256 _automationNonce,
    address _callingSafe
  ) internal view returns (GelatoTypes.ModuleData memory) {
    bytes memory resolverArgData = _resolverModuleArg(
      address(this),
      abi.encodeWithSelector(
        this.checker.selector,
        _callingSafe,
        _automationNonce,
        _request.transaction,
        _request.triggerResolverTree
      )
    );

    GelatoTypes.ModuleData memory updatedModuleData = _request.moduleData;
    updatedModuleData.args[0] = resolverArgData;
    return updatedModuleData;
  }

  function getUpdatedWeb3FunctionArgDataOffchain(
    OffchainAutomationRequest calldata _request,
    uint256 _automationNonce,
    address _callingSafe
  ) internal view returns (GelatoTypes.ModuleData memory) {
    string memory automationManagerHexAddy = Strings.toHexString(
      (uint256(uint160(address(this)))),
      20
    );
    string memory safeHexAddy = Strings.toHexString(
      (uint256(uint160(_callingSafe))),
      20
    );

    bytes memory web3FunctionArgData = _web3FunctionModuleArg(
      _request.offchainFunctionHash,
      abi.encode(
        automationManagerHexAddy,
        safeHexAddy,
        _automationNonce,
        _request.transactionGenerator,
        _request.transactionArgs,
        _request.resolverTreeArgs
      )
    );
    GelatoTypes.ModuleData memory updatedModuleData = _request.moduleData;
    updatedModuleData.args[
      updatedModuleData.args.length - 2
    ] = web3FunctionArgData;
    return updatedModuleData;
  }

  function getOnchainTaskId(
    AutomationRequest calldata _request,
    address callingSafe
  ) external view returns (bytes32 taskId) {
    uint256 currAutomationNonce = automationNonces[callingSafe];
    GelatoTypes.ModuleData
      memory updatedModuleData = getUpdatedWeb3FunctionArgDataOnchain(
        _request,
        currAutomationNonce,
        callingSafe
      );
    taskId = automate.getTaskId({
      taskCreator: address(this),
      execAddress: address(this),
      execSelector: bytes4(abi.encodePacked(this.executeAutomation.selector)),
      moduleData: updatedModuleData,
      feeToken: _request.feeToken
    });
  }

  function getOffchainTaskId(
    OffchainAutomationRequest calldata _request,
    address callingSafe
  ) external view returns (bytes32 taskId) {
    uint256 currAutomationNonce = automationNonces[callingSafe];
    GelatoTypes.ModuleData
      memory updatedModuleData = getUpdatedWeb3FunctionArgDataOffchain(
        _request,
        currAutomationNonce, // just copying behaviour from createOffchainAutomation
        callingSafe
      );
    taskId = automate.getTaskId({
      taskCreator: address(this),
      execAddress: address(this),
      execSelector: bytes4(
        abi.encodePacked(this.executeOffchainAutomation.selector)
      ),
      moduleData: updatedModuleData,
      feeToken: _request.feeToken
    });
  }

  function createOffchainAutomation(
    OffchainAutomationRequest calldata _request
  ) external whenNotPaused returns (bytes32 taskId) {
    uint256 automationNonce = automationNonces[msg.sender];
    if (
      automations[msg.sender][automationNonce].status !=
      GEBoolLib.Bool.Undefined
    ) {
      revert AutomationAlreadyCreated(msg.sender, automationNonce, taskId);
    }
    // The last module mast be TRIGGER
    // The second last module must be WEB3_FUNCTION
    if (
      _request.moduleData.modules[_request.moduleData.modules.length - 2] !=
      GelatoTypes.Module.WEB3_FUNCTION
    ) {
      revert Web3ModuleNotEnabled();
    }

    if (_request.moduleData.args.length != _request.moduleData.modules.length) {
      revert ModuleDataArgsMismatch(
        _request.moduleData.args.length,
        _request.moduleData.modules.length
      );
    }

    Automation storage automation = automations[msg.sender][automationNonce];
    automation.status = GEBoolLib.Bool.True;
    automation.maxExecutions = _request.maxExecutions;
    automation.automationHash = getOffchainAutomationHash(
      msg.sender,
      automationNonce,
      _request.transactionGenerator,
      _request.transactionArgs,
      _request.resolverTreeArgs
    );
    automation.deadline = _request.deadline;
    if (_request.approvers.length > 0) {
      automation.approvalRequired = true;
      for (uint256 i = 0; i < _request.approvers.length; ) {
        automation.approvers[_request.approvers[i]] = true;
        unchecked {
          ++i;
        }
      }
    }
    automationNonces[msg.sender]++;

    GelatoTypes.ModuleData
      memory updatedModuleData = getUpdatedWeb3FunctionArgDataOffchain(
        _request,
        automationNonce,
        msg.sender
      );
    taskId = _createTask(
      address(this),
      abi.encodePacked(this.executeOffchainAutomation.selector),
      updatedModuleData,
      _request.feeToken
    );
    automation.taskId = taskId;

    emit AutomationCreated({
      safe: msg.sender,
      taskId: taskId,
      isOnchain: false,
      offchainFunctionHash: _request.offchainFunctionHash,
      automationNonce: automationNonce
    });
  }

  function cancelAutomationByOwner(
    address _safe,
    uint256 _automationNonce,
    bytes32 _taskId
  ) external {
    if (_msgSender() != owner()) {
      revert AutomationCancelFailed(_safe, _taskId, _automationNonce);
    }
    _cancelAutomation(_safe, _automationNonce, _taskId);
  }

  function cancelAutomation(
    address _safe,
    uint256 _automationNonce,
    bytes32 _taskId
  ) external whenNotPaused {
    if (_msgSender() != _safe) {
      revert AutomationCancelFailed(_safe, _taskId, _automationNonce);
    }
    _cancelAutomation(_safe, _automationNonce, _taskId);
  }

  function _cancelAutomation(
    address _safe,
    uint256 _automationNonce,
    bytes32 _taskId
  ) internal {
    _cancelTask(_taskId);
    delete automations[_safe][_automationNonce];
    emit AutomationCancelled(_safe, _taskId, _automationNonce);
  }

  function pauseAutomation(
    address _safe,
    uint256 _automationNonce
  ) external whenNotPaused {
    Automation storage automation = automations[_safe][_automationNonce];
    if (!ISafe(_safe).isOwner(msg.sender)) {
      revert AutomationPauseFailed(_safe, automation.taskId, _automationNonce);
    }
    if (automation.status != GEBoolLib.Bool.True) {
      revert AutomationInactive(_safe, automation.taskId, _automationNonce);
    }

    automation.status = GEBoolLib.Bool.False;

    emit AutomationPaused(_safe, automation.taskId, _automationNonce);
  }

  function unpauseAutomation(
    address _safe,
    uint256 _automationNonce
  ) external whenNotPaused {
    Automation storage automation = automations[_safe][_automationNonce];
    if (!ISafe(_safe).isOwner(msg.sender)) {
      revert AutomationUnpauseFailed(
        _safe,
        automation.taskId,
        _automationNonce
      );
    }
    if (automation.status != GEBoolLib.Bool.False) {
      revert AutomationNotPaused(_safe, automation.taskId, _automationNonce);
    }

    automation.status = GEBoolLib.Bool.True;

    emit AutomationUnpaused(_safe, automation.taskId, _automationNonce);
  }

  function checker(
    address _safe,
    uint256 _automationNonce,
    SafeTypes.Tx calldata _transaction,
    TriggerResolverLib.TriggerResolverNode[] calldata _triggerResolverTree
  ) external view returns (bool canExec, bytes memory execPayload) {
    if (!isActiveAutomation(_safe, _automationNonce)) {
      return (false, bytes("AutomationManager.checker: Automation not active"));
    }

    if (_triggerResolverTree.length == 0) {
      canExec = true;
    } else {
      canExec = TriggerResolverLib._isValid(_triggerResolverTree, 0);
    }

    execPayload = abi.encodeCall(
      this.executeAutomation,
      (_safe, _automationNonce, _transaction)
    );
  }

  function executeAutomation(
    address _safe,
    uint256 _automationNonce,
    SafeTypes.Tx calldata _transaction
  ) external whenNotPaused onlyDedicatedMsgSender(address(this)) nonReentrant {
    Automation storage automation = automations[_safe][_automationNonce];

    if (automation.status != GEBoolLib.Bool.True) {
      revert AutomationInactive(_safe, automation.taskId, _automationNonce);
    }

    /// @dev safe guard against malicious _transaction payload
    if (
      automation.automationHash !=
      getAutomationHash(_safe, _automationNonce, _transaction)
    ) {
      revert InvalidAutomationHash(_safe, automation.taskId, _automationNonce);
    }

    // Transfer gelato fee
    (uint256 fee, address feeToken) = _getFeeDetails();
    _transfer(_safe, fee, feeToken);

    if (block.timestamp >= automation.deadline) {
      _cancelAutomation(_safe, _automationNonce, automation.taskId);
      return;
    }

    if (automation.approvalRequired) {
      bytes32 pendingTxHash = getPendingTxHash(
        _safe,
        _automationNonce,
        automation.transactionIndex,
        _transaction
      );
      pendingTransactions[pendingTxHash] = GEBoolLib.Bool.True;

      emit AutomationPending(
        _safe,
        automation.taskId,
        pendingTxHash,
        _automationNonce,
        automation.transactionIndex
      );
    } else {
      bool success = _execute(_safe, _transaction);

      if (!success) {
        revert AutomationExecutionFailed(
          _safe,
          automation.taskId,
          _automationNonce,
          automation.transactionIndex
        );
      }

      emit AutomationExecuted(
        _safe,
        automation.taskId,
        _automationNonce,
        automation.transactionIndex
      );
    }

    automation.transactionIndex++;

    // Cancel automation once it reaches max executions
    if (automation.transactionIndex >= automation.maxExecutions) {
      _cancelAutomation(_safe, _automationNonce, automation.taskId);
    }
  }

  function executeOffchainAutomation(
    address _safe,
    uint256 _automationNonce,
    bytes32 _automationHash,
    SafeTypes.Tx calldata _transaction,
    bytes calldata _signature
  ) external whenNotPaused onlyDedicatedMsgSender(address(this)) nonReentrant {
    Automation storage automation = automations[_safe][_automationNonce];

    if (automation.status != GEBoolLib.Bool.True) {
      revert AutomationInactive(_safe, automation.taskId, _automationNonce);
    }

    /// @dev safe guard against malicious _transaction payload
    if (automation.automationHash != _automationHash) {
      revert InvalidAutomationHash(_safe, automation.taskId, _automationNonce);
    }

    SignatureValidatorLib._validateAutomationSignature(
      automationSigner,
      automation.automationHash,
      _transaction,
      _signature
    );

    {
      // Transfer gelato fee
      (uint256 fee, address feeToken) = _getFeeDetails();
      _transfer(_safe, fee, feeToken);

      if (block.timestamp >= automation.deadline) {
        _cancelAutomation(_safe, _automationNonce, automation.taskId);
        return;
      }
    }

    if (automation.approvalRequired) {
      bytes32 pendingTxHash = getPendingTxHash(
        _safe,
        _automationNonce,
        automation.transactionIndex,
        _transaction
      );
      pendingTransactions[pendingTxHash] = GEBoolLib.Bool.True;

      emit AutomationPending(
        _safe,
        automation.taskId,
        pendingTxHash,
        _automationNonce,
        automation.transactionIndex
      );
    } else {
      bool success = _execute(_safe, _transaction);

      if (!success) {
        revert AutomationExecutionFailed(
          _safe,
          automation.taskId,
          _automationNonce,
          automation.transactionIndex
        );
      }

      emit AutomationExecuted(
        _safe,
        automation.taskId,
        _automationNonce,
        automation.transactionIndex
      );
    }

    automation.transactionIndex++;

    // Cancel automation once it reaches max executions
    if (automation.transactionIndex >= automation.maxExecutions) {
      _cancelAutomation(_safe, _automationNonce, automation.taskId);
      return;
    }
  }

  function executePendingTx(
    address _safe,
    uint256 _automationNonce,
    SafeTypes.Tx calldata _transaction,
    uint256 _transactionIndex
  ) external whenNotPaused {
    bytes32 pendingTxHash = getPendingTxHash(
      _safe,
      _automationNonce,
      _transactionIndex,
      _transaction
    );
    if (pendingTransactions[pendingTxHash] != GEBoolLib.Bool.True) {
      revert AutomationNotPending(_safe, pendingTxHash, _automationNonce);
    }

    Automation storage automation = automations[_safe][_automationNonce];
    if (!automation.approvers[msg.sender]) {
      revert NotApprover(_safe, automation.taskId, _automationNonce);
    }

    delete pendingTransactions[pendingTxHash];

    bool success = _execute(_safe, _transaction);

    if (!success) {
      revert AutomationExecutionFailed(
        _safe,
        automation.taskId,
        _automationNonce,
        _transactionIndex
      );
    }

    emit AutomationExecuted(
      _safe,
      automation.taskId,
      _automationNonce,
      _transactionIndex
    );
  }

  function getAutomationHash(
    address _safe,
    uint256 _automationNonce,
    SafeTypes.Tx memory _transaction
  ) public pure returns (bytes32) {
    return keccak256(abi.encode(_safe, _automationNonce, _transaction));
  }

  function getOffchainAutomationHash(
    address _safe,
    uint256 _automationNonce,
    string memory _transactionGenerator,
    string memory _transactionArgs,
    string memory _resolverTreeArgs
  ) public pure returns (bytes32) {
    return
      keccak256(
        abi.encode(
          _safe,
          _automationNonce,
          _transactionGenerator,
          _transactionArgs,
          _resolverTreeArgs
        )
      );
  }

  function isActiveAutomation(
    address _safe,
    uint256 _automationNonce
  ) public view returns (bool) {
    return automations[_safe][_automationNonce].status == GEBoolLib.Bool.True;
  }

  function getPendingTxHash(
    address _safe,
    uint256 _automationNonce,
    uint256 _transactionIndex,
    SafeTypes.Tx memory _transaction
  ) public pure returns (bytes32) {
    return
      keccak256(
        abi.encode(_safe, _automationNonce, _transactionIndex, _transaction)
      );
  }

  function isApprover(
    address _safe,
    uint256 _automationNonce,
    address _approver
  ) external view returns (bool) {
    return automations[_safe][_automationNonce].approvers[_approver];
  }

  ////////////////////////////////////
  // Offchain automation management //

  function updateAutomationSigner(address _newSigner) external onlyOwner {
    if (_newSigner == address(0)) {
      revert InvalidSigner();
    }
    automationSigner = _newSigner;
  }

  ///////////////////////////////
  // Gelato API key management //

  function updateSecretSigner(address _newSigner) external onlyOwner {
    if (_newSigner == address(0)) {
      revert InvalidSigner();
    }
    secretSigner = _newSigner;
  }

  // EIP-1271 implementation
  function isValidSignature(
    bytes32 hash,
    bytes memory signature
  ) external view override returns (bytes4) {
    address recoveredSigner = ECDSA.recover(hash, signature);
    // Check if the recovered signer matches the trusted signer
    if (recoveredSigner == secretSigner) {
      return this.isValidSignature.selector; // Return the magic value 0x1626ba7e
    } else {
      return 0xffffffff; // Return invalid signature value
    }
  }

  // Override supportsInterface to support ERC165
  function supportsInterface(
    bytes4 interfaceId
  ) public view virtual override(ERC165) returns (bool) {
    return
      interfaceId == type(IERC1271).interfaceId ||
      super.supportsInterface(interfaceId);
  }
}
