// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Policy} from "./Policy.sol";
import {ISafe} from "../../interfaces/ISafe.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {PolicyTypes} from "../../lib/PolicyTypes.sol";
import {SafeTypes} from "../../lib/SafeTypes.sol";
import {GEBoolLib} from "../../lib/GEBoolLib.sol";
import {BytesLib} from "../../lib/BytesLib.sol";
import {MultiSendDecoderLib} from "../../lib/MultiSendDecoderLib.sol";

struct SpendingLimit {
  uint256 valueLimit;
  PolicyTypes.TimePeriod timePeriod;
  uint8 approvals;
}

struct TokenTransfer {
  address token;
  address destination;
  uint256 amount;
}

contract SpendingLimitPolicy is Policy {
  using GEBoolLib for GEBoolLib.Bool;
  mapping(bytes32 groupId => mapping(address token => bytes32 SpendingLimitsHash)) spendingLimits;

  mapping(bytes32 groupId => mapping(address token => mapping(address destination => GEBoolLib.Bool)))
    public destinations;

  mapping(address safe => mapping(address delegate => mapping(address token => PolicyTypes.SpentPerTimePeriod)))
    public spentPerTimePeriod;

  address private constant MULTISEND =
    0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761;
  uint8 immutable SELECTOR_LENGTH = 4;
  uint8 public constant MAX_DESTINATIONS = type(uint8).max;
  uint8 public constant MAX_LIMITS = type(uint8).max;

  constructor(address _manager) Policy(_manager) {}

  event DestinationAdded(
    bytes32 indexed groupId,
    address indexed token,
    address indexed destination
  );

  event DestinationRemoved(
    bytes32 indexed groupId,
    address indexed token,
    address indexed destination
  );

  event SpendingLimitsSet(
    bytes32 indexed groupId,
    address indexed token,
    bytes32 indexed limitHash,
    SpendingLimit[] limits
  );

  error SpendingLimitsNotSorted(SpendingLimit[]);

  error SpendingLimitInvalidProof(
    bytes32 groupId,
    address token,
    SpendingLimit[] limits
  );

  error SpendingLimitEmpty(bytes32 groupId, address token);

  error SpendingLimitInvalidDestination(
    bytes32 groupId,
    address token,
    address destination
  );

  error SpendingLimitsTooLarge();

  function validatePolicyTx(
    PolicyTypes.ValidatePolicyTx calldata parameter
  )
    external
    override
    onlyManager
    returns (PolicyTypes.PolicyOutput memory output)
  {
    (bool skipped, TokenTransfer memory transfer) = _decodeTransfer(
      parameter.action.transaction.to,
      parameter.action.transaction.value,
      parameter.action.transaction.data
    );
    if (skipped) {
      output.action = PolicyTypes.PolicyAction.Skipped;
      return output;
    }

    // Verify the single transfer and get the number of approvals
    SpendingLimit[] memory singleLimits = abi.decode(
      parameter.policyProof,
      (SpendingLimit[])
    );
    bytes32 limitAccessList = spendingLimits[parameter.groupId][transfer.token];
    _verifyActiveSpendingLimits(
      parameter.groupId,
      transfer.token,
      limitAccessList,
      singleLimits
    );
    _verifyValidDestination(
      parameter.groupId,
      transfer.token,
      transfer.destination
    );

    output.action = PolicyTypes.PolicyAction.Allowed;
    output.approvals = getApprovalsNumber(
      singleLimits,
      _getAndUpdateSpentPerTimePeriod(
        parameter.safe,
        parameter.delegate,
        transfer.token,
        transfer.amount
      )
    );

    return output;
  }

  function addDestinations(
    bytes32 groupId,
    address token,
    address[] calldata destination
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    if (destination.length >= MAX_DESTINATIONS) {
      revert SpendingLimitsTooLarge();
    }
    uint8 destinationLength = uint8(destination.length);
    for (uint8 i = 0; i < destinationLength; ) {
      _addDestination(groupId, token, destination[i]);
      unchecked {
        ++i;
      }
    }
  }

  function removeDestinations(
    bytes32 groupId,
    address token,
    address[] calldata destination
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    uint256 destinationLength = destination.length;
    if (destinationLength >= MAX_DESTINATIONS) {
      revert SpendingLimitsTooLarge();
    }
    for (uint8 i = 0; i < destinationLength; ) {
      _removeDestination(groupId, token, destination[i]);
      unchecked {
        ++i;
      }
    }
  }

  function isSpendingLimitSorted(
    SpendingLimit[] calldata limits
  ) public pure returns (bool) {
    if (limits.length >= MAX_LIMITS) {
      revert SpendingLimitsTooLarge();
    }
    uint8 limitsLength = uint8(limits.length);
    if (limitsLength <= 1) {
      return true;
    }

    for (uint8 i = 1; i < limitsLength; ) {
      PolicyTypes.TimePeriod lastTimePeriod = limits[i - 1].timePeriod;
      PolicyTypes.TimePeriod currTimePeriod = limits[i].timePeriod;

      // time period should always be >= than previous one
      if (currTimePeriod < lastTimePeriod) {
        return false;
        // if they match, we should be increasing in valuelimit (>=)
      } else if (currTimePeriod == lastTimePeriod) {
        uint256 currValueLimit = limits[i].valueLimit;
        uint256 lastValueLimit = limits[i - 1].valueLimit;
        if (currValueLimit <= lastValueLimit) {
          return false;
        }
      }
      unchecked {
        ++i;
      }
    }
    return true;
  }

  function addSpendingLimits(
    bytes32 groupId,
    address token,
    SpendingLimit[] calldata limits
  ) external {
    verifyIsGroupEditor(groupId, msg.sender);
    if (limits.length == 0) {
      spendingLimits[groupId][token] = PolicyTypes.DEACTIVATED_VALUE;
      emit SpendingLimitsSet(
        groupId,
        token,
        PolicyTypes.DEACTIVATED_VALUE,
        limits
      );
      return;
    }
    if (!isSpendingLimitSorted(limits)) {
      revert SpendingLimitsNotSorted(limits);
    }
    bytes32 limitHash = keccak256(abi.encode(limits));
    spendingLimits[groupId][token] = limitHash;
    emit SpendingLimitsSet(groupId, token, limitHash, limits);
  }

  function getApprovalsNumber(
    SpendingLimit[] memory limits,
    PolicyTypes.SpentPerTimePeriodMin memory spent
  ) public pure returns (uint8) {
    uint8 maxApprovals = 0;

    if (limits.length >= MAX_LIMITS) {
      revert SpendingLimitsTooLarge();
    }
    uint8 limitsLength = uint8(limits.length);
    for (uint8 i = 0; i < limitsLength; ) {
      if (
        // If it is a daily time period, and the daily spent (including this one) is greater than the limit, we need to
        // update the max approvals.
        (limits[i].timePeriod == PolicyTypes.TimePeriod.Hourly &&
          spent.hourlySpent > limits[i].valueLimit) ||
        (limits[i].timePeriod == PolicyTypes.TimePeriod.Daily &&
          spent.dailySpent > limits[i].valueLimit) ||
        (limits[i].timePeriod == PolicyTypes.TimePeriod.Weekly &&
          spent.weeklySpent > limits[i].valueLimit) ||
        (limits[i].timePeriod == PolicyTypes.TimePeriod.Monthly &&
          spent.monthlySpent > limits[i].valueLimit)
      ) {
        maxApprovals = maxApprovals > limits[i].approvals
          ? maxApprovals
          : limits[i].approvals;
      }
      unchecked {
        ++i;
      }
    }
    return maxApprovals;
  }

  function getSpentPerTimePeriod(
    address safe,
    address delegate,
    address token
  ) external view returns (PolicyTypes.SpentPerTimePeriod memory spent) {
    uint40 timestamp = uint40(block.timestamp);
    spent = spentPerTimePeriod[safe][delegate][token];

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

  function _addDestination(
    bytes32 groupId,
    address token,
    address destination
  ) internal {
    destinations[groupId][token][destination] = GEBoolLib.Bool.True;
    emit DestinationAdded(groupId, token, destination);
  }

  function _removeDestination(
    bytes32 groupId,
    address token,
    address destination
  ) internal {
    destinations[groupId][token][destination] = GEBoolLib.Bool.False;
    emit DestinationRemoved(groupId, token, destination);
  }

  function _getAndUpdateSpentPerTimePeriod(
    address safe,
    address delegate,
    address token,
    uint256 value
  ) internal returns (PolicyTypes.SpentPerTimePeriodMin memory spent) {
    uint40 timestamp = uint40(block.timestamp);
    PolicyTypes.SpentPerTimePeriod storage spentStore = spentPerTimePeriod[
      safe
    ][delegate][token];

    if (timestamp - spentStore.hourlyReset > PolicyTypes.SECONDS_PER_HOUR) {
      spentStore.hourlySpent = value;
      spentStore.hourlyReset = timestamp;
    } else {
      spentStore.hourlySpent += value;
    }

    if (timestamp - spentStore.dailyReset > PolicyTypes.SECONDS_PER_DAY) {
      spentStore.dailySpent = value;
      spentStore.dailyReset = timestamp;
    } else {
      spentStore.dailySpent += value;
    }

    if (timestamp - spentStore.weeklyReset > PolicyTypes.SECONDS_PER_WEEK) {
      spentStore.weeklySpent = value;
      spentStore.weeklyReset = timestamp;
    } else {
      spentStore.weeklySpent += value;
    }

    if (timestamp - spentStore.monthlyReset > PolicyTypes.SECONDS_PER_MONTH) {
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

  function _verifyActiveSpendingLimits(
    bytes32 groupId,
    address token,
    bytes32 limitAccessList,
    SpendingLimit[] memory limits
  ) internal pure {
    // If this group and token has no policy, skipped.
    if (
      limitAccessList == PolicyTypes.DEACTIVATED_VALUE ||
      limitAccessList == PolicyTypes.EMPTY
    ) {
      revert SpendingLimitEmpty(groupId, token);
    }
    // If the provided limits are incorrect, reject.
    if (keccak256(abi.encode(limits)) != limitAccessList) {
      revert SpendingLimitInvalidProof(groupId, token, limits);
    }
  }

  function _verifyValidDestination(
    bytes32 groupId,
    address token,
    address destination
  ) internal view {
    if (
      destinations[groupId][token][destination].isTrue() ||
      destinations[groupId][token][PolicyTypes.ALLOW_ALL_ADDRESS].isTrue()
    ) {
      return;
    }

    revert SpendingLimitInvalidDestination(groupId, token, destination);
  }

  function _decodeTransfer(
    address to,
    uint256 value,
    bytes calldata data
  ) internal pure returns (bool skipped, TokenTransfer memory transfer) {
    // eth transfer
    if (data.length == 0) {
      return (
        false,
        TokenTransfer({token: PolicyTypes.ETH, destination: to, amount: value})
      );
    }

    // transfer(address to, uint256 value)
    // 4 + 32 + 32 = 68
    // selector + address + uint256
    if (data.length != 68) {
      return (true, transfer);
    }

    bytes4 funcSelector = bytes4(data[:SELECTOR_LENGTH]);
    if (funcSelector != IERC20.transfer.selector) {
      return (true, transfer);
    }
    (address destination, uint256 amount) = abi.decode(
      data[SELECTOR_LENGTH:],
      (address, uint256)
    );
    return (
      false,
      TokenTransfer({token: to, destination: destination, amount: amount})
    );
  }
}
