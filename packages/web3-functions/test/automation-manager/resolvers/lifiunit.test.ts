import hre, { ethers } from "hardhat";
import { randomAddress } from "@fountain/solidity/test/utils";
import { Web3FunctionHardhat } from "@gelatonetwork/web3-functions-sdk/hardhat-plugin";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "@fountain/solidity/test/utils/deployAutomationContracts";
import {
  LifiPriceResolver,
  LifiRequest,
} from "../../../web3-functions/automation-manager/lifi/types";
import { NATIVE_CURRENCY_ADDRESS } from "../../../constants";
import {
  GREATER_THAN,
  OffchainResolverTree,
  OPERAND,
  RESOLVER_NODE_LIFI_PRICE_TAG,
} from "../../../web3-functions/automation-manager/resolvers/types";
import { createOffchainAutomation } from "@fountain/solidity/test/utils/automationUtils";
import { expect } from "chai";

const { w3f } = hre;

const transferEth = {
  to: randomAddress(),
  value: ethers.parseEther("0.1").toString(),
  data: "0x",
  operation: 0,
};
const fee = ethers.parseEther("0.1");
const abiCoder = new ethers.AbiCoder();

describe.skip("LifiPrice", function () {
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

  it("Return true with one lifi price trigger resolver and executes", async () => {
    const { automate, executor } = context;

    const lifiPriceResolver: LifiPriceResolver = {
      triggerPrice: "0",
      condition: GREATER_THAN,
      priceFetchingArgs: {
        fromChain: "8453",
        toChain: "1",
        fromToken: NATIVE_CURRENCY_ADDRESS, // ETH
        toToken: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // USDC
        fromAmount: "1000000000000000001",
        fromAddress: safeAddress as `0x${string}`,
        toAddress: randomAddress() as `0x${string}`,
        slippage: 0.01,
        allowBridges: "all",
        allowExchanges: "all",
        order: "CHEAPEST",
      },
    };

    const triggerResolverTree: OffchainResolverTree = [
      {
        logicType: OPERAND,
        operand: {
          resolver: RESOLVER_NODE_LIFI_PRICE_TAG,
          resolverArgs: JSON.stringify(lifiPriceResolver),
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

    expect(result).to.be.true;
  });
});
