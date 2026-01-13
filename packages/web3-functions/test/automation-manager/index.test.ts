import hre, { ethers } from "hardhat";

import { expect } from "chai";
import { before } from "mocha";
import { Web3FunctionHardhat } from "@gelatonetwork/web3-functions-sdk/hardhat-plugin";
import {
  RESOLVER_NODE_ONCHAIN_TAG,
  AND,
  OffchainResolverTree,
  OPERAND,
  OR,
  Condition,
  OffchainResolverNode,
} from "../../web3-functions/automation-manager/resolvers/types";
import {
  deployAndSetupUniswapV2PairAndTokens,
  deployUniswapV2Oracle,
} from "@fountain/solidity/test/utils/deploy";
import { randomAddress } from "@fountain/solidity/test//utils/random";
import { parseEther } from "ethers";
import { NATIVE_CURRENCY_ADDRESS } from "../../constants";
import {
  AutomationContractsContext,
  deployAndSetupAutomationContracts,
} from "@fountain/solidity/test/utils/deployAutomationContracts";
import { createOffchainAutomation } from "@fountain/solidity/test/utils/automationUtils";

const { w3f } = hre;

const transferEth = {
  to: randomAddress(),
  value: ethers.parseEther("0.1").toString(),
  data: "0x",
  operation: 0,
};
const fee = ethers.parseEther("0.1");
const abiCoder = new ethers.AbiCoder();

describe.skip("OffChainAutomationManager", function () {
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

  it("Gas price trigger Triggered", async () => {
    const { automate, executor } = context;
    const resolverTree = await prepareGasPriceResolverTree(0);
    const { automationNonce, moduleData } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );
    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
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
        JSON.stringify(resolverTree),
      ],
    );
    const web3FunctionDataArgs = abiCoder.encode(
      ["string", "bytes"],
      [offchainCheckerHash, web3FunctionData],
    );
    moduleData.args[2] = web3FunctionDataArgs;

    // successful execution
    expect(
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
        ),
    ).to.not.be.reverted;

    // funds transferred
    const balance = await ethers.provider.getBalance(transferEth.to);
    expect(balance).to.equal(ethers.parseEther("0.1"));
  });

  it("Balance trigger Triggered", async () => {
    const resolverTree = await prepareBalanceResolverTree({
      walletBalance: 2,
      balanceThreshold: 1.5,
      condition: 2,
    });
    const { automationNonce } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );
    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });

    expect(result.canExec).to.equal(true);
  });

  it("Balance trigger NOT Triggered", async () => {
    const resolverTree = await prepareBalanceResolverTree({
      walletBalance: 2,
      balanceThreshold: 2.5,
      condition: 2,
    });
    const { automationNonce } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );

    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });

    expect(result.canExec).to.equal(false);
  });

  /**
   *           AND (i: 0)
   *       /               \
   *      (OR) (i: 1)       Operand(True) (i: 2)
   *    /           \
   *  False (i: 3)   True (i: 4)
   */
  it("Return true with multiple resolvers and top level AND", async () => {
    const topAnd = {
      logicType: AND,
      operand: {
        // operand is ignored
        resolver: RESOLVER_NODE_ONCHAIN_TAG,
        resolverArgs: "",
      },
      childrenIndexes: [1, 2],
    } satisfies OffchainResolverNode;

    const balanceTriggerReturnsTrue = await prepareBalanceResolverTree({
      walletBalance: 2,
      balanceThreshold: 1.5,
      condition: 2,
    });

    const orNode = {
      logicType: OR,
      operand: {
        // operand is ignored
        resolver: RESOLVER_NODE_ONCHAIN_TAG,
        resolverArgs: "",
      },
      childrenIndexes: [3, 4],
    } satisfies OffchainResolverNode;

    const leafNodeLeftPriceTriggerReturnsFalse =
      await prepareDefaultPriceTriggerTree({
        condition: 1, // LT
        threshold: 4,
      });

    const leafNodeRightGasPriceReturnsTrue =
      await prepareGasPriceResolverTree(1);

    const resolverTree: OffchainResolverTree = [
      topAnd,
      orNode,
      balanceTriggerReturnsTrue[0],
      leafNodeLeftPriceTriggerReturnsFalse[0],
      leafNodeRightGasPriceReturnsTrue[0],
    ];

    const { automationNonce } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );

    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });

    expect(result.canExec).to.equal(true);
  });

  /**
   *           AND (i: 0)
   *       /               \
   *      (AND) (i: 1)       Operand(True) (i: 2)
   *    /           \
   *  False (i: 3)   True (i: 4)  NEEDS BOTH OF THESE BUT WONT GET IT
   */
  it("Return false with multiple resolvers and top level AND", async () => {
    const topAnd = {
      logicType: AND,
      operand: {
        // operand is ignored
        resolver: RESOLVER_NODE_ONCHAIN_TAG,
        resolverArgs: "",
      },
      childrenIndexes: [1, 2],
    } satisfies OffchainResolverNode;

    const balanceTriggerReturnsTrue = await prepareBalanceResolverTree({
      walletBalance: 2,
      balanceThreshold: 1.5,
      condition: 2,
    });

    const andNode = {
      logicType: AND,
      operand: {
        // operand is ignored
        resolver: RESOLVER_NODE_ONCHAIN_TAG,
        resolverArgs: "",
      },
      childrenIndexes: [3, 4],
    } satisfies OffchainResolverNode;

    const leafNodeLeftPriceTriggerReturnsFalse =
      await prepareDefaultPriceTriggerTree({
        condition: 1, // LT
        threshold: 4,
      });

    const leafNodeRightGasPriceReturnsTrue =
      await prepareGasPriceResolverTree(1);

    const resolverTree: OffchainResolverTree = [
      topAnd,
      andNode,
      balanceTriggerReturnsTrue[0],
      leafNodeLeftPriceTriggerReturnsFalse[0],
      leafNodeRightGasPriceReturnsTrue[0],
    ];

    const { automationNonce } = await createOffchainAutomation(
      context,
      offchainCheckerHash,
      transferEth,
      JSON.stringify(resolverTree),
    );

    const { result } = await offchainManager.run("onRun", {
      userArgs: {
        resolverTreeArgs: JSON.stringify(resolverTree),
        automationManager: automationManagerAddress,
        safe: safeAddress,
        automationNonce: Number(automationNonce),
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transferEth),
      },
    });

    expect(result.canExec).to.equal(false);
  });

  const prepareGasPriceResolverTree = async (
    maxBaseFee: number,
  ): Promise<OffchainResolverTree> => {
    const encodedResolverArgs = abiCoder.encode(
      ["uint256 maxGasFee"],
      [maxBaseFee],
    );
    return [
      {
        logicType: OPERAND,
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodedResolverArgs, // max gas fee of 0 should pass because block.basefee is 0 by default here
          triggerResolverAddress:
            (await context.gasPriceTriggerResolver.getAddress()) as `0x${string}`,
        },

        childrenIndexes: [],
      },
    ];
  };
  const prepareBalanceResolverTree = async ({
    walletBalance,
    balanceThreshold,
    condition,
  }: {
    walletBalance: number;
    balanceThreshold: number;
    condition: Condition;
  }): Promise<OffchainResolverTree> => {
    const wallet = randomAddress();

    await ethers.provider.send("hardhat_setBalance", [
      wallet,
      "0x" + parseEther(walletBalance.toString()).toString(16),
    ]);

    const balanceTrigger = {
      target: wallet,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther(balanceThreshold.toString()),
      condition: condition,
    };

    const encodedResolverArgs = abiCoder.encode(
      [
        "tuple(address target, address token, uint256 threshold, uint8 condition)[]",
      ],
      [
        [
          [
            balanceTrigger.target,
            balanceTrigger.token,
            balanceTrigger.threshold,
            balanceTrigger.condition,
          ],
        ],
      ],
    );

    return [
      {
        logicType: OPERAND,
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodedResolverArgs,
          triggerResolverAddress:
            (await context.balanceTriggerResolver.getAddress()) as `0x${string}`,
        },

        childrenIndexes: [],
      },
    ];
  };
  const prepareDefaultPriceTriggerTree = async ({
    condition,
    threshold,
  }: {
    condition: Condition;
    threshold: number;
  }): Promise<OffchainResolverTree> => {
    const { mockWeth, mockUSDC, uniswapV2PriceOracle, uniswapV2Pair } =
      await createUniswapV2Contracts();

    const resolverArgs = {
      quoteAsset: mockWeth.target,
      baseAsset: mockUSDC.target,
      condition: condition, // GT
      threshold: threshold, // 4 will be less than 4000000000 so it WILL trigger
      oracle: uniswapV2PriceOracle.target,
      additionalArgs: abiCoder.encode(["address"], [uniswapV2Pair.target]),
    };

    const encodedResolverArgs = abiCoder.encode(
      [
        "tuple(address baseAsset, address quoteAsset, address oracle, uint256 threshold, uint8 condition, bytes additionalArgs)[]",
      ],
      [
        [
          [
            resolverArgs.baseAsset,
            resolverArgs.quoteAsset,
            resolverArgs.oracle,
            resolverArgs.threshold,
            resolverArgs.condition,
            resolverArgs.additionalArgs,
          ],
        ],
      ],
    );

    return [
      {
        logicType: OPERAND,
        operand: {
          resolver: RESOLVER_NODE_ONCHAIN_TAG,
          resolverArgs: encodedResolverArgs,
          triggerResolverAddress:
            (await context.priceTriggerResolver.getAddress()) as `0x${string}`,
        },

        childrenIndexes: [],
      },
    ];
  };
  const createUniswapV2Contracts = async () => {
    const [owner] = await ethers.getSigners();
    const uniswapV2Contracts =
      await deployAndSetupUniswapV2PairAndTokens(owner);
    const mockUSDC = uniswapV2Contracts.mockUSDC;
    const mockWeth = uniswapV2Contracts.mockWeth;
    const uniswapV2Pair = uniswapV2Contracts.uniswapV2Pair;
    const uniswapV2PriceOracle = await deployUniswapV2Oracle(owner);
    return {
      mockUSDC,
      mockWeth,
      uniswapV2Pair,
      uniswapV2PriceOracle,
    };
  };
});
