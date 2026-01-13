// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Policy} from "./Policy.sol";
import {PolicyTypes} from "../../lib/PolicyTypes.sol";
import {GEBoolLib} from "../../lib/GEBoolLib.sol";
import {ZeroExLib} from "../../lib/ZeroExLib.sol";
import {BytesLib} from "../../lib/BytesLib.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

struct SwapLimit {
  uint256 inputTokenAmount; // Limit for purchasing outputToken in terms of inputToken
  address outputToken; // Token that can be purchased with inputToken
  PolicyTypes.TimePeriod timePeriod; // Time period for which the limit is applicable
}

contract SwapLimitPolicy is Policy {
  using GEBoolLib for bool;
  using GEBoolLib for GEBoolLib.Bool;

  mapping(bytes32 groupId => mapping(address inputToken => bytes32 swapLimitsHash)) swapLimits;

  mapping(address safe => mapping(address delegate => mapping(address inputToken => mapping(address outputToken => PolicyTypes.SpentPerTimePeriod))))
    public spentPerTimePeriod;

  event SwapLimitsSet(
    bytes32 indexed groupId,
    address indexed inputToken,
    bytes32 indexed limitHash,
    SwapLimit[] limits
  );

  error SwapLimitsNotSorted(SwapLimit[]);

  error SwapLimitsInvalidProof(
    bytes32 groupId,
    address inputToken,
    SwapLimit[] limits
  );

  error SwapLimitsTooLarge();

  error SwapLimitsEmpty(bytes32 groupId, address inputToken);

  error SwapLimitsDeactivated(bytes32 groupId, address inputToken);

  error SwapLimitsInvalidProxy(address proxy);

  error SwapLimitsInvalidPair(
    bytes32 groupId,
    address inputToken,
    address outputToken
  );

  error SwapLimitsExceeded(
    bytes32 groupId,
    address inputToken,
    SwapLimit limit,
    uint256 spent
  );

  address private constant MULTISEND =
    0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761;

  uint8 immutable SELECTOR_LENGTH = 4;
  uint8 public constant MAX_SWAP_LIMITS = type(uint8).max;

  address private immutable exchangeProxy;

  constructor(address _manager, address _exchangeProxy) Policy(_manager) {
    exchangeProxy = _exchangeProxy;
  }

  // We need to be able to support MultiSend swaps here as well. In that case, the first transaction
  // could be the approval selector, and the second would be the actual ZeroEx swap.
  function validatePolicyTx(
    PolicyTypes.ValidatePolicyTx calldata parameter
  )
    external
    override
    onlyManager
    returns (PolicyTypes.PolicyOutput memory output)
  {
    if (parameter.action.transaction.data.length < SELECTOR_LENGTH) {
      output.action = PolicyTypes.PolicyAction.Skipped;
      return output;
    }
    bytes4 selector = bytes4(
      BytesLib.slice(parameter.action.transaction.data, 0, SELECTOR_LENGTH)
    );
    // First check if approve tx and validate
    if (selector == IERC20.approve.selector) {
      bytes32 swapLimitsApproveTokenHash = swapLimits[parameter.groupId][
        parameter.action.transaction.to
      ];
      bool approveSkipped = _decodeApprove(
        parameter.action.transaction.data,
        parameter.action.transaction.value,
        exchangeProxy,
        swapLimitsApproveTokenHash
      );
      if (approveSkipped) {
        output.action = PolicyTypes.PolicyAction.Skipped;
        return output;
      }

      output.action = PolicyTypes.PolicyAction.Allowed;
      return output;
    }
    // Now check if ZeroEx swap and validate
    (bool skipped, ZeroExLib.ZeroExSwapData memory swapData) = ZeroExLib
      ._getZeroExSwapData(
        selector,
        parameter.action.transaction.data,
        parameter.action.transaction.value
      );
    if (skipped) {
      output.action = PolicyTypes.PolicyAction.Skipped;
      return output;
    }
    _verifyExchangeProxy(parameter.action.transaction.to, exchangeProxy);
    SwapLimit[] memory swapLimitsProof = abi.decode(
      parameter.policyProof,
      (SwapLimit[])
    );
    bytes32 swapLimitsHash = swapLimits[parameter.groupId][swapData.inputToken];
    _verifyActiveSwapLimits(
      parameter.groupId,
      swapData.inputToken,
      swapLimitsHash,
      swapLimitsProof
    );
    SwapLimit memory limit = _verifyAllowedTokenPair(
      parameter.groupId,
      swapData.inputToken,
      swapData.outputToken,
      swapLimitsProof
    );
    _verifySwapLimit(
      parameter.groupId,
      swapData.inputToken,
      limit,
      _getAndUpdateSpentPerTimePeriod(
        parameter.safe,
        parameter.delegate,
        swapData.inputToken,
        swapLimitsProof[0].outputToken == PolicyTypes.ETH
          ? PolicyTypes.ETH
          : swapData.outputToken,
        swapData.inputTokenAmount
      )
    );

    output.action = PolicyTypes.PolicyAction.Allowed;
    return output;
  }

  function addSwapLimits(
    bytes32 groupId,
    address inputToken,
    SwapLimit[] calldata limits
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    if (limits.length == 0) {
      swapLimits[groupId][inputToken] = PolicyTypes.DEACTIVATED_VALUE;
      emit SwapLimitsSet(
        groupId,
        inputToken,
        PolicyTypes.DEACTIVATED_VALUE,
        limits
      );
      return;
    }
    if (!isSwapLimitSorted(limits)) {
      revert SwapLimitsNotSorted(limits);
    }
    bytes32 limitHash = keccak256(abi.encode(limits));
    swapLimits[groupId][inputToken] = limitHash;
    emit SwapLimitsSet(groupId, inputToken, limitHash, limits);
  }

  function getSpentPerTimePeriod(
    address safe,
    address delegate,
    address inputToken,
    address outputToken
  ) external view returns (PolicyTypes.SpentPerTimePeriod memory spent) {
    uint40 timestamp = uint40(block.timestamp);
    spent = spentPerTimePeriod[safe][delegate][inputToken][outputToken];

    if (timestamp - spent.hourlyReset > PolicyTypes.SECONDS_PER_HOUR) {
      spent.hourlySpent = 0;
      spent.hourlyReset = timestamp;
    }
    if (timestamp - spent.dailyReset > PolicyTypes.SECONDS_PER_DAY) {
      spent.dailySpent = 0;
      spent.dailyReset = timestamp;
    }
    if (timestamp - spent.weeklyReset > PolicyTypes.SECONDS_PER_WEEK) {
      spent.weeklySpent = 0;
      spent.weeklyReset = timestamp;
    }
    if (timestamp - spent.monthlyReset > PolicyTypes.SECONDS_PER_MONTH) {
      spent.monthlySpent = 0;
      spent.monthlyReset = timestamp;
    }
  }

  /**
   * @dev Checks if an array of SwapLimit structs is sorted in a deterministic order.
   * @param limits The array of SwapLimit structs to check.
   * @return bool True if the array is sorted, false otherwise.
   *
   * Sorting order:
   * 1. inputTokenAmount (ascending)
   * 2. timePeriod (ascending)
   * 3. outputToken (ascending)
   *
   * The function compares adjacent elements, ensuring the above order is maintained.
   * It returns false if any pair of adjacent elements violates the sorting criteria,
   * or if duplicate entries are found.
   */
  function isSwapLimitSorted(
    SwapLimit[] calldata limits
  ) public pure returns (bool) {
    if (limits.length >= MAX_SWAP_LIMITS) {
      revert SwapLimitsTooLarge();
    }
    uint8 limitsLength = uint8(limits.length);
    if (limitsLength <= 1) {
      return true;
    }

    for (uint256 i = 1; i < limitsLength; ++i) {
      SwapLimit calldata prev = limits[i - 1];
      SwapLimit calldata curr = limits[i];

      if (prev.inputTokenAmount < curr.inputTokenAmount) continue;
      if (prev.inputTokenAmount > curr.inputTokenAmount) return false;

      if (prev.timePeriod < curr.timePeriod) continue;
      if (prev.timePeriod > curr.timePeriod) return false;

      if (prev.outputToken >= curr.outputToken) return false;
    }
    return true;
  }

  function _verifyActiveSwapLimits(
    bytes32 groupId,
    address inputToken,
    bytes32 swapLimitsHash,
    SwapLimit[] memory limits
  ) internal pure {
    // If this group and token has no policy, reject.
    if (swapLimitsHash == PolicyTypes.EMPTY) {
      revert SwapLimitsEmpty(groupId, inputToken);
    }
    if (swapLimitsHash == PolicyTypes.DEACTIVATED_VALUE) {
      revert SwapLimitsDeactivated(groupId, inputToken);
    }
    // If the provided limits are incorrect, reject.
    if (keccak256(abi.encode(limits)) != swapLimitsHash) {
      revert SwapLimitsInvalidProof(groupId, inputToken, limits);
    }
  }

  function _verifySwapLimit(
    bytes32 groupId,
    address inputToken,
    SwapLimit memory limit,
    PolicyTypes.SpentPerTimePeriodMin memory spent
  ) internal pure {
    if (
      limit.timePeriod == PolicyTypes.TimePeriod.Hourly &&
      spent.hourlySpent > limit.inputTokenAmount
    ) {
      revert SwapLimitsExceeded(groupId, inputToken, limit, spent.hourlySpent);
    }
    if (
      limit.timePeriod == PolicyTypes.TimePeriod.Daily &&
      spent.dailySpent > limit.inputTokenAmount
    ) {
      revert SwapLimitsExceeded(groupId, inputToken, limit, spent.dailySpent);
    }
    if (
      limit.timePeriod == PolicyTypes.TimePeriod.Weekly &&
      spent.weeklySpent > limit.inputTokenAmount
    ) {
      revert SwapLimitsExceeded(groupId, inputToken, limit, spent.weeklySpent);
    }
    if (
      limit.timePeriod == PolicyTypes.TimePeriod.Monthly &&
      spent.monthlySpent > limit.inputTokenAmount
    ) {
      revert SwapLimitsExceeded(groupId, inputToken, limit, spent.monthlySpent);
    }
  }

  function _verifyAllowedTokenPair(
    bytes32 groupId,
    address swapInputToken,
    address swapOutputToken,
    SwapLimit[] memory limits
  ) internal pure returns (SwapLimit memory limit) {
    // If the first limit's outputToken is address(0), then any outputToken is allowed.
    if (limits[0].outputToken == address(0)) {
      return limits[0];
    }

    // Returns the first limit that matches the outputToken.
    if (limits.length >= MAX_SWAP_LIMITS) {
      revert SwapLimitsTooLarge();
    }
    uint8 limitsLength = uint8(limits.length);
    for (uint8 i = 0; i < limitsLength; ) {
      if (limits[i].outputToken == swapOutputToken) {
        return limits[i];
      }
      unchecked {
        ++i;
      }
    }

    revert SwapLimitsInvalidPair(groupId, swapInputToken, swapOutputToken);
  }

  function _decodeApprove(
    bytes calldata data,
    uint256 value,
    address proxy,
    bytes32 swapLimitsHash
  ) internal pure returns (bool skipped) {
    // approve(address spender, uint256 amount)
    // 4 + 32 + 32 = 68
    // selector + address + uint256
    if (data.length != 68 || value != 0) {
      return true;
    }

    if (
      swapLimitsHash == PolicyTypes.EMPTY ||
      swapLimitsHash == PolicyTypes.DEACTIVATED_VALUE
    ) {
      return true;
    }

    (address spender, ) = abi.decode(
      data[SELECTOR_LENGTH:],
      (address, uint256)
    );

    if (spender != proxy) {
      return true;
    }

    return false;
  }

  function _verifyExchangeProxy(address to, address proxy) internal pure {
    if (to != proxy) {
      revert SwapLimitsInvalidProxy(to);
    }
  }

  function _getAndUpdateSpentPerTimePeriod(
    address safe,
    address delegate,
    address inputToken,
    address outputToken,
    uint256 value
  ) internal returns (PolicyTypes.SpentPerTimePeriodMin memory spent) {
    uint40 timestamp = uint40(block.timestamp);
    PolicyTypes.SpentPerTimePeriod storage spentStore = spentPerTimePeriod[
      safe
    ][delegate][inputToken][outputToken];

    if (timestamp - spentStore.hourlyReset >= PolicyTypes.SECONDS_PER_HOUR) {
      spentStore.hourlySpent = value;
      spentStore.hourlyReset = timestamp;
    } else {
      spentStore.hourlySpent += value;
    }

    if (timestamp - spentStore.dailyReset >= PolicyTypes.SECONDS_PER_DAY) {
      spentStore.dailySpent = value;
      spentStore.dailyReset = timestamp;
    } else {
      spentStore.dailySpent += value;
    }

    if (timestamp - spentStore.weeklyReset >= PolicyTypes.SECONDS_PER_WEEK) {
      spentStore.weeklySpent = value;
      spentStore.weeklyReset = timestamp;
    } else {
      spentStore.weeklySpent += value;
    }

    if (timestamp - spentStore.monthlyReset >= PolicyTypes.SECONDS_PER_MONTH) {
      spentStore.monthlySpent = value;
      spentStore.monthlyReset = timestamp;
    } else {
      spentStore.monthlySpent += value;
    }

    return
      PolicyTypes.SpentPerTimePeriodMin({
        hourlySpent: spentStore.hourlySpent,
        dailySpent: spentStore.dailySpent,
        weeklySpent: spentStore.weeklySpent,
        monthlySpent: spentStore.monthlySpent
      });
  }
}
