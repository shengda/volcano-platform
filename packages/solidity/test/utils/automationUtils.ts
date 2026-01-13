import { AutomationContractsContext } from "./deployAutomationContracts";
import { ethers } from "hardhat";
import {
  Condition,
  Module,
  TriggerType,
  encodeBalanceTriggerArgs,
  getAutomationHash,
} from "./gelatoUtils";
import { SafeTransaction } from "@gnosis.pm/safe-contracts";
import { MintableERC20, TestUniswapV2Router } from "../../typechain-types";
import {
  IUniswapV2Pair,
  signAndExecSafeTransaction,
  UniswapV2PriceOracle,
} from "../..";
import { LogicType } from "../lib/TriggerResolverLib.test";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import {
  deployAndSetupUniswapV2EqualPair,
  deployUniswapV2Oracle,
} from "./deploy";
import { NATIVE_CURRENCY_ADDRESS, NULL_ADDRESS } from "../../constants";
import { MaxUint256 } from "ethers";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();
const abiCoder = new ethers.AbiCoder();

export const createAutomation = async (
  context: AutomationContractsContext,
  transfer: {
    to: string;
    value: bigint;
    data: string;
    operation: number;
  },
  token: string = NATIVE_CURRENCY_ADDRESS,
  feeAddress: string = NATIVE_CURRENCY_ADDRESS,
  maxExecutions: bigint = 1n,
  deadline: bigint = MaxUint256,
  approvers: string[] = [],
  condition: Condition = Condition.GreaterThanOrEqual,
  overrideTree?: any,
) => {
  // resolver data is not included in createAutomation for gas and security benefits
  // contract will check AutomationRequest and encode resolver data
  const moduleData = {
    modules: [Module.RESOLVER, Module.PROXY, Module.SINGLE_EXEC],
    args: ["0x", "0x", "0x"],
  };
  const { safeAccount, ownerKeys, automationManager } = context;
  const safeAddress = await safeAccount.getAddress();

  const automationNonce = await automationManager.automationNonces(safeAddress);
  const automationHash = getAutomationHash(
    safeAddress,
    automationNonce,
    transfer,
  );

  const automationManagerAddress = await automationManager.getAddress();
  const balanceTrigger = {
    target: safeAddress,
    token: token,
    threshold: ethers.parseEther("1.5"),
    condition: condition,
  };
  const balanceTriggerResolverAddress =
    await context.balanceTriggerResolver.getAddress();

  const topNode = overrideTree || {
    logicType: LogicType.OPERAND,
    operand: {
      // operand is ignored
      resolver: balanceTriggerResolverAddress,
      resolverArgs: encodeBalanceTriggerArgs([balanceTrigger]),
    },
    childrenIndexes: [],
  };
  const triggerResolverTree = [topNode];
  const taskData = automationManager.interface.encodeFunctionData(
    "createAutomation",
    [
      {
        transaction: transfer,
        triggerResolverTree,
        moduleData,
        maxExecutions,
        deadline,
        approvers: approvers,
        feeToken: feeAddress,
      },
    ],
  );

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
  return {
    tx,
    automationHash,
    automationNonce,
    triggerResolverTree,
  };
};

export const createOffchainAutomation = async (
  context: AutomationContractsContext,
  offchainFunctionHash: string,
  transfer: {
    to: string;
    value: string;
    data: string;
    operation: number;
  },
  resolverTreeArgs: string,
  maxExecutions: bigint = 1n,
  deadline: bigint = MaxUint256,
  feeAddress: string = NATIVE_CURRENCY_ADDRESS,
  approvers: string[] = [],
) => {
  const triggerArgs = defaultAbiCoder.encode(["bytes"], ["0x"]);
  const blockTriggerArgs = defaultAbiCoder.encode(
    ["uint8", "bytes"],
    [TriggerType.BLOCK, triggerArgs],
  );
  const moduleData = {
    modules: [
      Module.PROXY,
      Module.SINGLE_EXEC,
      Module.WEB3_FUNCTION,
      Module.TRIGGER,
    ],
    args: ["0x", "0x", "0x", blockTriggerArgs],
  };
  const { safeAccount, ownerKeys, automationManager } = context;
  const safeAddress = await safeAccount.getAddress();
  const automationNonce = await automationManager.automationNonces(safeAddress);

  const automationManagerAddress = await automationManager.getAddress();
  const taskData = automationManager.interface.encodeFunctionData(
    "createOffchainAutomation",
    [
      {
        offchainFunctionHash,
        transactionGenerator: "simple",
        transactionArgs: JSON.stringify(transfer),
        resolverTreeArgs,
        moduleData,
        maxExecutions,
        deadline,
        approvers,
        feeToken: feeAddress,
      },
    ],
  );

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
  return {
    tx,
    automationNonce,
    moduleData,
  };
};

export const cancelAutomation = async (
  context: AutomationContractsContext,
  taskId: string,
  automationNonce: bigint,
) => {
  const { safeAccount, ownerKeys, automationManager } = context;
  const automationManagerAddress = await automationManager.getAddress();
  const safeAddress = await safeAccount.getAddress();
  const taskData = automationManager.interface.encodeFunctionData(
    "cancelAutomation",
    [safeAddress, automationNonce, taskId],
  );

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
  return await signAndExecSafeTransaction(safeAccount, ownerKeys, safeTx);
};

// set up a liquidity pool with a pair of USDC and WETH
export const setupLiquidityPool = async (
  owner: HardhatEthersSigner,
): Promise<{
  mockUSDC: MintableERC20;
  mockUSDT: MintableERC20;
  uniswapV2PriceOracle: UniswapV2PriceOracle;
  uniswapV2Pair: IUniswapV2Pair;
  uniswapV2Router: TestUniswapV2Router;
}> => {
  const uniswapV2Contracts = await deployAndSetupUniswapV2EqualPair(owner);

  const mockUSDC = uniswapV2Contracts.mockUSDC;
  const mockUSDT = uniswapV2Contracts.mockUSDT;
  const mockWeth = uniswapV2Contracts.mockWeth;
  const uniswapV2PriceOracle = await deployUniswapV2Oracle(owner);

  const uniswapV2Pair = uniswapV2Contracts.uniswapV2Pair;
  const uniswapV2Router = uniswapV2Contracts.uniswapV2Router;

  return {
    mockUSDC,
    mockUSDT,
    uniswapV2PriceOracle,
    uniswapV2Pair,
    uniswapV2Router,
  };
};
