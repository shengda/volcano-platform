import {
  AllowlistPolicy__factory,
  ERC20__factory,
  GnosisSafe__factory,
  IUniswapV2Router__factory,
  MultiSend__factory,
  PolicyManager__factory,
  SpendingLimitPolicy__factory,
  SwapLimitPolicy__factory,
  TestCounter__factory,
} from "@fountain/solidity";
import { Address } from "./types/Address";
import { ChainId } from "./types/ChainId";

export const GOERLI_CHAIN_ID_BIG_INT = 5n;
export const SEPOLIA_CHAIN_ID_BIG_INT = 11155111n;

export const multiSendInterface = MultiSend__factory.createInterface();

export const policyManagerInterface = PolicyManager__factory.createInterface();
export const policyManagerABI = PolicyManager__factory.abi;

export const spendingLimitPolicyABI = SpendingLimitPolicy__factory.abi;
export const spendingLimitPolicyInterface =
  SpendingLimitPolicy__factory.createInterface();

export const allowlistPolicyABI = AllowlistPolicy__factory.abi;
export const allowlistPolicyInterface =
  AllowlistPolicy__factory.createInterface();

export const swapPolicyABI = SwapLimitPolicy__factory.abi;
export const swapPolicyInterface = SwapLimitPolicy__factory.createInterface();

export const gnosisSafeABI = GnosisSafe__factory.abi;
export const GNOSIS_SAFE_INTERFACE = GnosisSafe__factory.createInterface();
export const NATIVE_CURRENCY_ADDRESS = Address.ofStringOrThrow(
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
);
export const NULL_ADDRESS = Address.ZERO;

export const tokenABI = ERC20__factory.abi;
export const tokenInterface = ERC20__factory.createInterface();

export const uniswapV2RouterABI = IUniswapV2Router__factory.abi;
export const uniswapV2RouterInterface =
  IUniswapV2Router__factory.createInterface();

export const testCounterABI = TestCounter__factory.abi;

export const MULTISEND_ADDRESS = Address.ofStringOrThrow(
  "0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761",
);

export const BIG_DELEGATE_TX_GAS_LIMIT = 1_850_000;

export const CHAIN_ID_TO_BLOCK_TIME: Record<ChainId, number> = {
  [ChainId.ETH_SEPOLIA]: 14,
  [ChainId.ETH_MAINNET]: 12,
  [ChainId.BASE_MAINNET]: 2,
  [ChainId.ARBITRUM_MAINNET]: 0.25,
};
