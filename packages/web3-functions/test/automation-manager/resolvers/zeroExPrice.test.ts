import hre, { ethers } from "hardhat";
import { expect } from "chai";
import { before } from "mocha";
import { Web3FunctionHardhat } from "@gelatonetwork/web3-functions-sdk/hardhat-plugin";
import {
  GREATER_THAN,
  MAINNET_CHAIN_ID,
  OffchainResolverTree,
  OPERAND,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "../../../web3-functions/automation-manager/resolvers/types";
import { randomAddress } from "@fountain/solidity/test/utils/random";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "@fountain/solidity/test/utils/deployAutomationContracts";
import { createOffchainAutomation } from "@fountain/solidity/test/utils/automationUtils";
import { NATIVE_CURRENCY_ADDRESS } from "../../../constants";

const { w3f } = hre;

const transferEth = {
  to: randomAddress(),
  value: ethers.parseEther("0.1").toString(),
  data: "0x",
  operation: 0,
};
const fee = ethers.parseEther("0.1");
const abiCoder = new ethers.AbiCoder();

describe.skip("ZeroExPrice", function () {
  let offchainManager: Web3FunctionHardhat;
  let context: AutomationContractsContext;
  let automationManagerAddress: string;
  let safeAddress: string;
  let offchainCheckerHash: string;

  before(async function () {
    context = await deployAndSetupAutomationContracts();

    offchainManager = w3f.get("automation-manager");
    offchainCheckerHash = await offchainManager.deploy();
    automationManagerAddress = await context.automationManager.getAddress();
    safeAddress = await context.safeAccount.getAddress();
  });

  it("Return true with one 0x price trigger resolver and executes", async () => {
    const { automate, executor } = context;
    const triggerResolverTree: OffchainResolverTree = [
      {
        logicType: OPERAND,
        operand: {
          resolver: RESOLVER_NODE_ZERO_EX_PRICE_TAG,
          resolverArgs: JSON.stringify({
            triggerPrice: "1000000000",
            condition: GREATER_THAN,
            outputDecimals: 6,
            apiWrapperParams: {
              chainId: MAINNET_CHAIN_ID,
              apiParams: {
                sellToken: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE", // ETH
                buyToken: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // Test USDC
                sellAmount: "1000000000000000000", // 1 ETH
              },
            },
          }),
        },
        childrenIndexes: [],
      },
    ];

    const { automationNonce, moduleData } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(triggerResolverTree),
    );

    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(triggerResolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });

    expect(result.canExec).to.equal(true);

    const web3FunctionData = abiCoder.encode(
      ["string", "string", "uint256", "string", "string", "string"],
      [
        automationManagerAddress.toLowerCase(),
        safeAddress.toLowerCase(),
        automationNonce,
        "simple",
        JSON.stringify(transferEth),
        JSON.stringify(triggerResolverTree),
      ],
    );

    const web3FunctionDataArgs = abiCoder.encode(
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
    const balance = await ethers.provider.getBalance(transferEth.to);
    expect(balance).to.equal(ethers.parseEther("0.1"));
  });
});
