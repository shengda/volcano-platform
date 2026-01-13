import hre from "hardhat";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "../utils/deployAutomationContracts";
import { Web3FunctionHardhat } from "@gelatonetwork/web3-functions-sdk/hardhat-plugin";
import { expect } from "chai";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";

import { randomAddress } from "../utils";
import { createOffchainAutomation } from "../utils/automationUtils";

const { w3f, ethers } = hre;

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

let context: AutomationContractsContext;
let offchainChecker: Web3FunctionHardhat;

const fee = ethers.parseEther("0.1");

// TODO move this to web3-functions
describe.skip("OffchainAutomations", function () {
  before(async () => {
    context = await deployAndSetupAutomationContracts();
    offchainChecker = w3f.get("automation-manager");
  });

  it("Execute offchain automation", async () => {
    const { safeAccount, ownerKeys, automationManager, automate, executor } =
      context;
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
    const offchainCheckerHash = await offchainChecker.deploy();
    console.log("Offchain checker hash " + offchainCheckerHash);
    // create automation task
    const { tx, automationNonce, moduleData } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );
    const automationManagerAddress = await automationManager.getAddress();
    const { result } = await offchainChecker.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });
    expect(result.canExec).to.be.true;
    console.log(result);

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const web3FunctionData = defaultAbiCoder.encode(
      ["string", "string", "uint256", "string", "string", "string"],
      [
        automationManagerAddress.toLowerCase(),
        safeAddress.toLowerCase(),
        automationNonce,
        "simple",
        JSON.stringify(transferEth),
        JSON.stringify(resolverTree),
      ],
    );
    const web3FunctionDataArgs = defaultAbiCoder.encode(
      ["string", "bytes"],
      [offchainCheckerHash, web3FunctionData],
    );
    moduleData.args[2] = web3FunctionDataArgs;

    // successful execution
    await automate
      .connect(executor)
      .exec(
        automationManagerAddress,
        (result as any).callData[0].to,
        (result as any).callData[0].data,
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
});
