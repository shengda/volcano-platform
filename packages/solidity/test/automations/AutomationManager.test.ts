import { expect } from "chai";
import hre from "hardhat";

import { ethers } from "hardhat";
import {
  Condition,
  Module,
  TriggerType,
  encodeBalanceTriggerArgs,
  encodeResolverArgs,
  encodeTriggerArgs,
} from "../utils/gelatoUtils";
import { getTimeStampNow } from "../utils/time";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "../utils/deployAutomationContracts";
import {
  cancelAutomation,
  createAutomation,
  createOffchainAutomation,
} from "../utils/automationUtils";
import { setAddressBalance } from "../utils/balances";
import { randomAddress } from "../utils/random";
import { deployErc20Contract } from "../utils/deploy";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { signAndExecSafeTransaction } from "../utils";
import { LogicType } from "../lib/TriggerResolverLib.test";
import { Web3FunctionHardhat } from "@gelatonetwork/web3-functions-sdk/hardhat-plugin";

import { NULL_ADDRESS, NATIVE_CURRENCY_ADDRESS } from "../../constants";
import { MaxUint256 } from "ethers";

const { deployments, w3f } = hre;

let context: AutomationContractsContext;

describe("AutomationManager", function () {
  before(async () => {
    context = await deployAndSetupAutomationContracts();
    await deployments.fixture();
  });
  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });
  // resolver data is not included in createAutomation for gas and security benefits
  // contract will check AutomationRequest and encode resolver data
  const moduleData = {
    modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
    args: ["0x", "0x", "0x"],
  };

  const fee = ethers.parseEther("0.1");

  it("Submit single execution automation with balance trigger", async () => {
    const { safeAccount, ownerKeys, automationManager } = context;
    const safeAddress = await safeAccount.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    // create automation task
    const { tx, automationNonce } = await createAutomation(
      context,
      transferEth,
    );
    expect(tx).to.not.be.reverted;
    expect(tx).to.emit(automationManager, "AutomationCreated");
    // Nonce should be 1, because this is the first initiation.
    expect(await automationManager.automationNonces(safeAddress)).to.equal(1);
    expect(
      (await automationManager.automations(safeAddress, automationNonce))[0],
    ).to.equal(1);
  });

  it("Cannot execute when balance trigger conditions not met", async () => {
    const { safeAccount, automationManager } = context;
    const safeAddress = await safeAccount.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
    );

    // insufficient balance
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.false;
  });

  it("Execute when balance trigger conditions are met for eth for greater than or equal", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const automationManagerAddress = await automationManager.getAddress();
    // this is a successful run
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];
    await setAddressBalance(safeAddress, "1.49");
    const [canExecFail, _] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;
    // transfer additional funds to get it equal to 1.5
    await setAddressBalance(safeAddress, "1.5");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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

  it("should fail if there are not enough funds to actually cover the fee", async () => {
    const { safeAccount, automationManager, automate, executor } = context;
    const safeAddress = await safeAccount.getAddress();
    const tokenContract = await deployErc20Contract(
      [safeAddress],
      [ethers.parseEther("1.5")],
    );
    const receiver = randomAddress();
    const transferToken = {
      to: await tokenContract.getAddress(),
      value: 0n,
      data: tokenContract.interface.encodeFunctionData("transfer", [
        receiver,
        ethers.parseEther("1.5"),
      ]),
      operation: 0,
    };
    const automationManagerAddress = await automationManager.getAddress();
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferToken,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferToken, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it equal to 1.5
    await setAddressBalance(safeAddress, "1.5");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferToken,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    // successful execution
    await expect(
      automate
        .connect(executor)
        .exec(
          automationManagerAddress,
          automationManagerAddress,
          execData,
          moduleData,
          ethers.parseEther("1.6"),
          NATIVE_CURRENCY_ADDRESS,
          true,
          {
            gasLimit: 1_000_000,
          },
        ),
    ).to.be.revertedWith(
      "Automate.exec: OpsProxy.executeCall: _transfer: ETH transfer failed",
    );
  });

  it("Execute when balance trigger conditions are met for eth for greater than", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [],
      Condition.GreaterThan,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // threshold in automationUtils was set to 1.5 exactly, so this should fail
    await setAddressBalance(safeAddress, "1.5");
    const [canExecFail, execDataFail] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;

    // set it to over 1.5
    await setAddressBalance(safeAddress, "1.51");

    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );

    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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

  it("fail to execute for eth, when there are not enough funds to make the execute function", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [],
      Condition.GreaterThan,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // threshold in automationUtils was set to 1.5 exactly, so this should fail
    await setAddressBalance(safeAddress, "1.5");
    const [canExecFail, execDataFail] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;

    // set it to over 1.5
    await setAddressBalance(safeAddress, "1.51");

    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );

    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    // Fail executing
    await setAddressBalance(safeAddress, "0");
    // successful execution
    await expect(
      automate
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
        ),
    ).to.be.revertedWith(
      "Automate.exec: OpsProxy.executeCall: _transfer: ETH transfer failed",
    );
    await setAddressBalance(safeAddress, "1.5");
  });

  it("Execute when balance trigger conditions are met for eth for less than", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [],
      Condition.LessThan,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // threshold in automationUtils was set to 1.5 exactly, so this should fail
    await setAddressBalance(safeAddress, "1.5");
    const [canExecFail, execDataFail] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;

    // set it to over 1.5
    await setAddressBalance(safeAddress, "1.49");

    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );

    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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

  it("Execute when balance trigger conditions are met for eth for less than or equal", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [],
      Condition.LessThanOrEqual,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // threshold in automationUtils was set to 1.5 exactly, so this should fail
    await setAddressBalance(safeAddress, "1.51");
    const [canExecFail, execDataFail] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;

    // set it to over 1.5
    await setAddressBalance(safeAddress, "1.5");

    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );

    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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

  it("Execute when balance trigger conditions are met for eth, but fee token is in erc20", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const feeTokenContract = await deployErc20Contract(
      [safeAddress],
      [ethers.parseEther("1.5")],
    );
    const feeTokenAddress = await feeTokenContract.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const transferFeeToken = {
      ...transferEth,
      to: randomAddress(),
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferFeeToken,
      NATIVE_CURRENCY_ADDRESS,
      feeTokenAddress,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferFeeToken, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferFeeToken,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    // successful execution
    await automate
      .connect(executor)
      .exec(
        automationManagerAddress,
        automationManagerAddress,
        execData,
        moduleData,
        fee,
        feeTokenAddress,
        true,
        {
          gasLimit: 1_000_000,
        },
      );

    // funds transferred
    const balance = await ethers.provider.getBalance(transferFeeToken.to);
    expect(balance).to.equal(ethers.parseEther("0.1"));
  });

  it("should fail when trying to execute for an eth balance trigger w/ erc20 fee token, but not enough erc20 exists", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const feeTokenContract = await deployErc20Contract(
      [safeAddress],
      [ethers.parseEther("1.5")],
    );
    const feeTokenAddress = await feeTokenContract.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const transferFeeToken = {
      ...transferEth,
      to: randomAddress(),
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferFeeToken,
      NATIVE_CURRENCY_ADDRESS,
      feeTokenAddress,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferFeeToken, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferFeeToken,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    // successful execution
    await expect(
      automate.connect(executor).exec(
        automationManagerAddress,
        automationManagerAddress,
        execData,
        moduleData,
        ethers.parseEther("1.6"), // more than the safe has.
        feeTokenAddress,
        true,
        {
          gasLimit: 1_000_000,
        },
      ),
    ).to.be.revertedWith(
      "Automate.exec: OpsProxy.executeCall: _transfer: ERC20 transfer failed",
    );
  });

  it("Execute when balance trigger conditions are met for an erc20", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const tokenContract = await deployErc20Contract(
      [safeAddress],
      [ethers.parseEther("1.5")],
    );
    const tokenAddress = await tokenContract.getAddress();
    const receiver = randomAddress();
    const transferData1 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [receiver, 100],
    );
    const transfer = {
      to: tokenAddress,
      data: transferData1,
      value: 0n,
      operation: 0,
    };
    const automationManagerAddress = await automationManager.getAddress();
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transfer,
      tokenAddress,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transfer, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer funds for gas
    await setAddressBalance(safeAddress, ".5");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transfer,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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
    const targetBalance = await tokenContract.balanceOf(receiver);
    expect(targetBalance).to.equal(100);
  });

  it("Cannot execute again", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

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
    const [canExec2, execData2] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec2).to.be.false;
    // expect cannot execute again
    await expect(
      automate
        .connect(executor)
        .exec(
          automationManagerAddress,
          automationManagerAddress,
          execData2,
          moduleData,
          fee,
          NATIVE_CURRENCY_ADDRESS,
          true,
          {
            gasLimit: 1_000_000,
          },
        ),
    ).to.be.revertedWith("Automate.exec: Task not found");
  });

  it("should cancel an automation", async () => {
    const { safeAccount, automationManager } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationHash, automationNonce, triggerResolverTree } =
      await createAutomation(context, transferEth);
    let taskId = "";
    const captureTaskId = (value: string) => {
      taskId = value;
      return true;
    };
    await expect(tx)
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        () => true,
        captureTaskId,
        () => true,
        () => true,
        () => true,
      );

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    // Now cancel it and prove that execution is false.
    console.log(
      `cancelling with: taskid: ${taskId}, automationHash: ${automationHash}`,
    );
    const cancelAutomationTx = await cancelAutomation(
      context,
      taskId,
      automationNonce,
    );
    expect(cancelAutomationTx)
      .to.emit(automationManager, "AutomationCancelled")
      .withArgs(
        () => true,
        taskId,
        () => true,
      );

    const [canExec2, execData2] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec2).to.be.false;
    const hexToUtf8 = decodeURIComponent(
      "%" +
        execData2
          .replace("0x", "")
          .match(/.{1,2}/g)!
          .join("%"),
    );
    expect(hexToUtf8).to.equal(
      "AutomationManager.checker: Automation not active",
    );
  });

  it("hitting max executions should cancel automation", async () => {
    const { safeAccount, automationManager, automate, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationHash, automationNonce, triggerResolverTree } =
      await createAutomation(context, transferEth);

    let taskId = "";
    const captureTaskId = (value: string) => {
      console.log("Initially captured taskId", value);
      taskId = value;
      return true;
    };

    await expect(tx)
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        () => true,
        captureTaskId,
        () => true,
        () => true,
        () => true,
      );

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await expect(
      automate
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
        ),
    )
      .to.emit(automationManager, "AutomationExecuted")
      .to.emit(automationManager, "AutomationCancelled")
      .withArgs(
        () => true,
        taskId,
        () => true,
      );
  });

  it("should successfully pause & unpause an automation", async () => {
    const { safeAccount, ownerKeys, automationManager } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
    );
    let taskId = "";
    const captureTaskId = (value: string) => {
      taskId = value;
      return true;
    };
    expect(tx)
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        () => true,
        captureTaskId,
        () => true,
        () => true,
      );

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    // prove it works in general
    expect(canExec).to.be.true;

    // pause it and prove it does not work

    await expect(
      automationManager
        .connect(ownerKeys[0])
        .pauseAutomation(safeAddress, automationNonce),
    ).to.emit(automationManager, "AutomationPaused");
    const [canExecPaused, execDataPaused] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExecPaused).to.be.false;

    // unpause and prove it works again

    await expect(
      automationManager
        .connect(ownerKeys[0])
        .unpauseAutomation(safeAddress, automationNonce),
    ).to.emit(automationManager, "AutomationUnpaused");
    const [canExec2, execData2] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    expect(canExec2).to.be.true;
  });

  it("should fail pausing and unpausing an automation due to validation errors", async () => {
    const { safeAccount, ownerKeys, automationManager, executor } = context;

    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferEth,
    );
    let taskId = "";
    const captureTaskId = (value: string) => {
      taskId = value;
      return true;
    };
    expect(tx)
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        () => true,
        captureTaskId,
        () => true,
        () => true,
      );

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferEth, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferEth,
      triggerResolverTree,
    );
    // prove it works in general
    expect(canExec).to.be.true;

    // pause it with the wrong owner

    await expect(
      automationManager
        .connect(executor)
        .pauseAutomation(safeAddress, automationNonce),
    ).to.be.revertedWithCustomError(automationManager, "AutomationPauseFailed");

    // pause it and then try pausing again and show it fails

    await expect(
      automationManager
        .connect(ownerKeys[0])
        .pauseAutomation(safeAddress, automationNonce),
    ).to.emit(automationManager, "AutomationPaused");

    await expect(
      automationManager
        .connect(ownerKeys[0])
        .pauseAutomation(safeAddress, automationNonce),
    ).to.be.revertedWithCustomError(automationManager, "AutomationInactive");

    await expect(
      automationManager
        .connect(executor)
        .unpauseAutomation(safeAddress, automationNonce),
    ).to.be.revertedWithCustomError(
      automationManager,
      "AutomationUnpauseFailed",
    );
    await expect(
      automationManager
        .connect(ownerKeys[0])
        .unpauseAutomation(safeAddress, automationNonce),
    ).to.emit(automationManager, "AutomationUnpaused");
    await expect(
      automationManager
        .connect(ownerKeys[0])
        .unpauseAutomation(safeAddress, automationNonce),
    ).to.be.revertedWithCustomError(automationManager, "AutomationNotPaused");
  });

  it("should submit an automation that requires approvers, and prove that you can't replay that same transaction", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;

    const approver1 = ownerKeys[0];
    const approver1Address = await approver1.getAddress();
    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();

    const destination = randomAddress();
    const transferVars = {
      to: destination,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };

    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferVars,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [approver1Address],
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferVars, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferVars,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    let pendingTxHash = "";
    let txnIndex = "";
    const replacePendingTxHash = (value: string) => {
      pendingTxHash = value;
      return true;
    };
    const replaceTxIndex = (value: string) => {
      txnIndex = value;
      return true;
    };

    // Did not execute, kept as pending.
    await expect(
      automate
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
        ),
    )
      .to.emit(automationManager, "AutomationPending")
      .withArgs(
        safeAddress,
        () => true,
        replacePendingTxHash,
        automationNonce,
        replaceTxIndex,
      );

    // funds transferred
    const balance = await ethers.provider.getBalance(destination);
    expect(balance).to.equal(ethers.parseEther("0"));

    await expect(
      automationManager
        .connect(approver1)
        .executePendingTx(safeAddress, automationNonce, transferVars, txnIndex),
    ).to.emit(automationManager, "AutomationExecuted");
    const balance2 = await ethers.provider.getBalance(destination);
    expect(balance2).to.equal(ethers.parseEther(".1"));

    await expect(
      automationManager
        .connect(approver1)
        .executePendingTx(safeAddress, automationNonce, transferVars, txnIndex),
    ).to.be.revertedWithCustomError(automationManager, "AutomationNotPending");
  });

  it("should fail an automation that requires approvers due to approvers", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;

    const approver1 = ownerKeys[0];
    const approver1Address = await approver1.getAddress();
    const safeAddress = await safeAccount.getAddress();
    const automationManagerAddress = await automationManager.getAddress();

    const destination = randomAddress();
    const transferVars = {
      to: destination,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };

    const { tx, automationNonce, triggerResolverTree } = await createAutomation(
      context,
      transferVars,
      NATIVE_CURRENCY_ADDRESS,
      NATIVE_CURRENCY_ADDRESS,
      1n,
      MaxUint256,
      [approver1Address],
    );
    expect(tx).to.not.be.reverted;

    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [safeAddress, automationNonce, transferVars, triggerResolverTree],
    );
    const resolverArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );

    // included resolver data here for testing
    // required by checker and execute functions
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    moduleData.args = [resolverArgs, "0x", "0x"];

    // transfer additional funds to get it above 1.5
    await setAddressBalance(safeAddress, "2");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      transferVars,
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    let pendingTxHash = "";
    let txnIndex = "";
    const replacePendingTxHash = (value: string) => {
      pendingTxHash = value;
      return true;
    };
    const replaceTxIndex = (value: string) => {
      txnIndex = value;
      return true;
    };

    // Did not execute, kept as pending.
    await expect(
      automate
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
        ),
    )
      .to.emit(automationManager, "AutomationPending")
      .withArgs(
        safeAddress,
        () => true,
        replacePendingTxHash,
        automationNonce,
        replaceTxIndex,
      );

    // funds transferred
    const balance = await ethers.provider.getBalance(destination);
    expect(balance).to.equal(ethers.parseEther("0"));

    await expect(
      automationManager
        .connect(executor)
        .executePendingTx(safeAddress, automationNonce, transferVars, txnIndex),
    ).to.be.revertedWithCustomError(automationManager, "NotApprover");

    await expect(
      automationManager
        .connect(approver1)
        .executePendingTx(safeAddress, 11111, transferVars, txnIndex),
    ).to.be.revertedWithCustomError(automationManager, "AutomationNotPending");
  });

  it("should execute a multi send transaction for a single transaction", async () => {
    const { safeAccount, ownerKeys, automationManager } = context;

    const safeAddress = await safeAccount.getAddress();
    const dest1 = randomAddress();
    await setAddressBalance(safeAddress, "2");
    const tx1 = {
      to: dest1,
      value: ethers.parseEther(".1"),
      operation: 0,
      data: "0x",
    };
    const response = await automationManager.getExecTx([tx1]);
    const nonce = await safeAccount.nonce();
    const safeTx: SafeTransaction = {
      to: response.to,
      value: response.value,
      data: response.data,
      operation: Number(response.operation),
      safeTxGas: 0,
      baseGas: 0,
      gasPrice: 0,
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: nonce.toString(),
    };
    const tx = await signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx);
    const balance2 = await ethers.provider.getBalance(dest1);
    expect(balance2).to.equal(ethers.parseEther(".1"));
  });

  it("should execute a multi send transaction for multiple transactions", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;

    const safeAddress = await safeAccount.getAddress();
    const dest1 = randomAddress();
    await setAddressBalance(safeAddress, "2");
    const tx1 = {
      to: dest1,
      value: ethers.parseEther(".1"),
      operation: 0,
      data: "0x",
    };
    const response = await automationManager.getExecTx([tx1, tx1]);
    const nonce = await safeAccount.nonce();
    const safeTx: SafeTransaction = {
      to: response.to,
      value: response.value,
      data: response.data,
      operation: Number(response.operation),
      safeTxGas: 0,
      baseGas: 0,
      gasPrice: 0,
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: nonce.toString(),
    };
    const tx = await signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx);
    const balance2 = await ethers.provider.getBalance(dest1);
    expect(balance2).to.equal(ethers.parseEther(".2"));
  });

  it("should fail when attempting to execute an automation from a non-safe address", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const safeAddress = await safeAccount.getAddress();
    await expect(
      automationManager
        .connect(ownerKeys[0])
        .executeAutomation(safeAddress, 0, transferEth),
    ).to.be.revertedWith("Only dedicated msg.sender");
  });

  it("should fail createAutomation due to resolver module not being enabled", async () => {
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };
    const { safeAccount, ownerKeys, automationManager } = context;
    const safeAddress = await safeAccount.getAddress();
    const destination = randomAddress();
    const automationNonce =
      await automationManager.automationNonces(safeAddress);
    const transferVars = {
      to: destination,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const automationManagerAddress = await automationManager.getAddress();
    const balanceTrigger = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: Condition.GreaterThan,
    };
    const balanceTriggerResolverAddress =
      await context.balanceTriggerResolver.getAddress();

    const topNode = {
      logicType: LogicType.OPERAND,
      operand: {
        // operand is ignored
        resolver: balanceTriggerResolverAddress,
        resolverArgs: encodeBalanceTriggerArgs([balanceTrigger]),
      },
      childrenIndexes: [],
    };
    const triggerResolverTree = [topNode];
    const nonce = await safeAccount.nonce();
    const moduleDataNonResolver = {
      modules: [Module.PROXY, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x", "0x"],
    };

    const failedModuleDataNonResolver =
      automationManager.interface.encodeFunctionData("createAutomation", [
        {
          transaction: transferVars,
          triggerResolverTree,
          moduleData: moduleDataNonResolver,
          maxExecutions: 1n,
          deadline: MaxUint256,
          approvers: [],
          feeToken: NATIVE_CURRENCY_ADDRESS,
        },
      ]);

    const safeTx: SafeTransaction = {
      to: automationManagerAddress,
      value: 0,
      data: failedModuleDataNonResolver,
      operation: 0,
      safeTxGas: 10_000_000,
      baseGas: 1,
      gasPrice: 1,
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: nonce.toString(),
    };

    await expect(
      signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx),
    ).to.emit(safeAccount, "ExecutionFailure");
  });

  it("should fail createAutomation due to module data mismatch not being enabled", async () => {
    const moduleData = {
      modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
      args: ["0x", "0x"],
    };
    const { safeAccount, ownerKeys, automationManager } = context;
    const safeAddress = await safeAccount.getAddress();
    const destination = randomAddress();
    const transferVars = {
      to: destination,
      value: ethers.parseEther("0.1"),
      data: "0x",
      operation: 0,
    };
    const automationManagerAddress = await automationManager.getAddress();
    const balanceTrigger = {
      target: safeAddress,
      token: NULL_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: Condition.GreaterThan,
    };
    const balanceTriggerResolverAddress =
      await context.balanceTriggerResolver.getAddress();

    const topNode = {
      logicType: LogicType.OPERAND,
      operand: {
        // operand is ignored
        resolver: balanceTriggerResolverAddress,
        resolverArgs: encodeBalanceTriggerArgs([balanceTrigger]),
      },
      childrenIndexes: [],
    };
    const triggerResolverTree = [topNode];
    const nonce = await safeAccount.nonce();

    const failedModuleDataNonResolver =
      automationManager.interface.encodeFunctionData("createAutomation", [
        {
          transaction: transferVars,
          triggerResolverTree,
          moduleData: moduleData,
          maxExecutions: 1n,
          deadline: MaxUint256,
          approvers: [],
          feeToken: NATIVE_CURRENCY_ADDRESS,
        },
      ]);

    const safeTx: SafeTransaction = {
      to: automationManagerAddress,
      value: 0,
      data: failedModuleDataNonResolver,
      operation: 0,
      safeTxGas: 10_000_000,
      baseGas: 1,
      gasPrice: 1,
      gasToken: NULL_ADDRESS,
      refundReceiver: NULL_ADDRESS,
      nonce: nonce.toString(),
    };

    await expect(
      signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx),
    ).to.emit(safeAccount, "ExecutionFailure");
  });

  it("Submit interval execution automation", async () => {
    const interval = 60 * 5;
    const startTime = (await getTimeStampNow()) + interval;
    const triggerArgs = encodeTriggerArgs({
      type: TriggerType.TIME,
      interval,
      start: startTime,
    });
  });

  it("Submit offchain automation", async () => {
    const { safeAccount, ownerKeys, automationManager } = context;
    const safeAddress = await safeAccount.getAddress();
    const receiver = randomAddress();
    const transferEth = {
      to: receiver,
      value: ethers.parseEther("0.1").toString(),
      data: "0x",
      operation: 0,
    };
    const resolverTree = [
      {
        logicType: 2, // OPERAND
        operand: {
          resolver: "true",
          resolverArgs: "",
        },
        childrenIndexes: [],
      },
    ];

    // create automation task
    const { tx, automationNonce } = await createOffchainAutomation(
      context,
      "QmVRAh6eRk9wHjJgTSBZHZAu5EGAvJkfz6QJSocW6B3Mpn", // a random offchain function hash
      transferEth,
      JSON.stringify(resolverTree),
    );
    expect(tx).to.not.be.reverted;
    expect(tx).to.emit(automationManager, "AutomationCreated");
    // Nonce should increment by 1.
    expect(await automationManager.automationNonces(safeAddress)).to.equal(
      automationNonce + 1n,
    );
    expect(
      (await automationManager.automations(safeAddress, automationNonce))[0],
    ).to.equal(1);
  });
});
