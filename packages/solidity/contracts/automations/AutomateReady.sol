// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../lib/GelatoTypes.sol";
import {PolicyTypes} from "../lib/PolicyTypes.sol";
import {SafeTypes} from "../lib/SafeTypes.sol";
import {IAutomate} from "../interfaces/IAutomate.sol";
import {ISafe} from "../interfaces/ISafe.sol";

/**
 * @dev Inherit this contract to allow your smart contract to
 * - Make synchronous fee payments.
 * - Have call restrictions for functions to be automated.
 */
// solhint-disable private-vars-leading-underscore
abstract contract AutomateReady {
  IAutomate public immutable automate;
  address private immutable feeCollector;

  /**
   * @dev
   * Only tasks created by _taskCreator defined in constructor can call
   * the functions with this modifier.
   */
  modifier onlyDedicatedMsgSender(address _taskCreator) {
    address proxyModuleAddress = IAutomate(automate).taskModuleAddresses(
      GelatoTypes.Module.PROXY
    );

    address opsProxyFactoryAddress = IProxyModule(proxyModuleAddress)
      .opsProxyFactory();

    (address dedicatedMsgSender, ) = IOpsProxyFactory(opsProxyFactoryAddress)
      .getProxyOf(_taskCreator);

    require(msg.sender == dedicatedMsgSender, "Only dedicated msg.sender");
    _;
  }

  /**
   * @dev
   * _taskCreator is the address which will create tasks for this contract.
   */
  constructor(address _automate) {
    automate = IAutomate(_automate);
    IGelato gelato = IGelato(IAutomate(_automate).gelato());
    feeCollector = gelato.feeCollector();
  }

  /**
   * @dev
   * Transfers fee to gelato for synchronous fee payments.
   *
   * _fee & _feeToken should be queried from IAutomate.getFeeDetails()
   */
  function _transfer(address _safe, uint256 _fee, address _feeToken) internal {
    if (_feeToken == PolicyTypes.ETH) {
      bool success = ISafe(_safe).execTransactionFromModule(
        feeCollector,
        _fee,
        bytes(""),
        SafeTypes.Operation.Call
      );
      require(success, "_transfer: ETH transfer failed");
    } else {
      (bool success, bytes memory returnData) = ISafe(_safe)
        .execTransactionFromModuleReturnData(
          _feeToken,
          0,
          abi.encodeWithSelector(
            IERC20(_feeToken).transfer.selector,
            feeCollector,
            _fee
          ),
          SafeTypes.Operation.Call
        );
      // for non standard ERC20, the success may be true but failure may be indicated via returnData so must check that
      require(
        success && (returnData.length == 0 || abi.decode(returnData, (bool))),
        "_transfer: ERC20 transfer failed"
      );
    }
  }

  function _getFeeDetails()
    internal
    view
    returns (uint256 fee, address feeToken)
  {
    (fee, feeToken) = automate.getFeeDetails();
  }
}
