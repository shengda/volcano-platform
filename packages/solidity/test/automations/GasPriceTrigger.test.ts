import { ethers } from "hardhat";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "../utils/deployAutomationContracts";
import { randomAddress, signAndExecSafeTransaction } from "../utils";
import { LogicType } from "../lib/TriggerResolverLib.test";
import { Module, encodeResolverArgs } from "../..";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { assert, expect } from "chai";
import { NATIVE_CURRENCY_ADDRESS, NULL_ADDRESS } from "../../constants";
import { MaxUint256 } from "ethers";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

let context: AutomationContractsContext;

describe("GasPriceTrigger", function () {
  before(async () => {
    context = await deployAndSetupAutomationContracts();
  });

  const defaultBaseGasPrice = 10000000000n;
  const fee = ethers.parseEther("0.1");

  it("Submit single execution automation with gas price trigger", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;
    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const encodedMaxGasPrice = defaultAbiCoder.encode(
      ["uint256"],
      [defaultBaseGasPrice],
    );

    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };

    const gasPriceTriggerResolverAddress =
      await context.gasPriceTriggerResolver.getAddress();

    const valid =
      await context.gasPriceTriggerResolver.validate(encodedMaxGasPrice);
    expect(valid).to.be.true;

    const topNode = {
      logicType: LogicType.OPERAND,
      operand: {
        // operand is ignored
        resolver: gasPriceTriggerResolverAddress,
        resolverArgs: encodedMaxGasPrice,
      },
      childrenIndexes: [],
    };
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const triggerResolverTree = [topNode];
    const taskData = automationManager.interface.encodeFunctionData(
      "createAutomation",
      [
        {
          transaction: transferEth,
          triggerResolverTree,
          moduleData,
          maxExecutions: 1n,
          deadline: MaxUint256,
          approvers: [],
          feeToken: NATIVE_CURRENCY_ADDRESS,
        },
      ],
    );
    const automationNonce =
      await automationManager.automationNonces(safeAddress);

    const nonce = await safeAccount.nonce();
    const safeTx: SafeTransaction = {
      to: automationManagerAddress,
      value: 0,
      data: taskData,
      operation: 0,
      safeTxGas: 0,
      baseGas: 0,
      gasPrice: 0,
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: nonce.toString(),
    };

    const tx = await signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx);
    expect(tx).to.not.be.reverted;
    expect(tx).to.emit(automationManager, "AutomationCreated");

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );
    moduleData.args = [resolverArgs, "0x", "0x"];
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    // successful execution
    await automate
      .connect(executor)
      .exec(
        automationManagerAddress,
        automationManagerAddress,
        execData,
        moduleData,
        fee,
        NATIVE_CURRENCY_ADDRESS,
        true,
        {
          gasLimit: 1_000_000,
        },
      );

    // funds transferred
    const balance = await ethers.provider.getBalance(receiver);
    expect(balance).to.equal(ethers.parseEther("0.1"));
  });

  describe("validate", function () {
    it("returns true if gas price is below max gas price", async () => {
      const blockNumber = await context.provider.getBlockNumber();
      const block = await context.provider.getBlock(blockNumber);
      assert(block !== null, "Block is null");
      const baseGasPrice = block.baseFeePerGas;
      assert(baseGasPrice !== null, "Block baseFeePerGas is null");

      const encodedMaxGasPrice = defaultAbiCoder.encode(
        ["uint256"],
        [baseGasPrice + 1n],
      );
      const valid =
        await context.gasPriceTriggerResolver.validate(encodedMaxGasPrice);
      expect(valid).to.be.true;
    });

    // TODO: see if we can fix baseFee being 0 in solidity on hardhat
  });
});
