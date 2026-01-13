import { SingletonStore } from ".";
import { getNetworkByChainId } from "./networks";
import { Address } from "./types/Address";
import { ChainId } from "./types/ChainId";

export type PolicyContractType =
  | "allow"
  | "spending"
  | "allowlistPolicy"
  | "swapLimitPolicy";

export type ContractType =
  | PolicyContractType
  | "uniswapV2Factory"
  | "uniswapV2Router"
  | "sushiSwapRouter"
  | "sushiSwapFactory"
  | "policyManager"
  | "automationManager"
  | "balanceTriggerResolver"
  | "gasPriceTriggerResolver"
  | "multisend"
  | "priceTriggerResolver"
  | "uniswapV2PriceOracle"
  | "swapLimitPolicy"
  | "multisendGenerator"
  | "sushiSwapRouter"
  | "sushiSwapFactory"
  | "uniswapV2SwapGenerator"
  | "intentActionManager"
  | "curveLiquidityRemover"
  | "uniswapLiquidityRemover"
  | "aaveV3Pool"
  | "aaveV3Oracle"
  | "weth"
  | "exposedTriggerResolver";

const contractAddresses: SingletonStore<SingletonStore<Address>> = {};

export const setContractAddress = (
  chainId: ChainId,
  contractType: ContractType,
  address: Address,
): void => {
  let chainContractAddress = contractAddresses[chainId.toString()];
  if (!chainContractAddress) {
    chainContractAddress = {};
    contractAddresses[chainId.toString()] = chainContractAddress;
  }

  chainContractAddress[contractType] = address;
};

export const getContractAddress = (
  chainId: ChainId | string | number,
  contractType: ContractType,
): Address => {
  // First check the singleton store
  let address = contractAddresses[chainId.toString()]?.[contractType];
  if (address) return address;

  const _chainId = ChainId.ofIntOrThrow(BigInt(chainId));

  // Then search for default deployment
  const network = getNetworkByChainId(_chainId);
  if (!network) {
    throw new Error(`No network for chainId ${chainId}`);
  }
  if (!network.isSupported) {
    throw new Error(`Network with chainId ${chainId} is not supported`);
  }

  address = network.deployments[contractType];
  if (!address)
    throw new Error(
      `No contract address for chainId ${chainId} and contractType ${contractType}`,
    );

  return address;
};

export const sortPolicyAddresses = (policies: Address[]) => {
  return policies.sort((a, b) => {
    const intA = BigInt(a);
    const intB = BigInt(b);
    return intA < intB ? -1 : intA > intB ? 1 : 0;
  });
};

export const sortPolicyAddressesAndProofs = (
  policies: Address[],
  proofs: string[],
) => {
  const paired = policies.map((policy, index) => ({
    policy: policy,
    proof: proofs[index],
  }));
  paired.sort((a, b) => {
    const intA = BigInt(a.policy);
    const intB = BigInt(b.policy);
    return intA < intB ? -1 : intA > intB ? 1 : 0;
  });
  const sortedPolicies = paired.map((p) => p.policy);
  const sortedProofs = paired.map((p) => p.proof);
  return { policies: sortedPolicies, proofs: sortedProofs };
};

export const getContractTypeFromAddress = (
  chainId: ChainId | string | number,
  address: `0x${string}`,
): ContractType => {
  const _chainId = ChainId.ofIntOrThrow(BigInt(chainId));

  const network = getNetworkByChainId(_chainId);
  if (!network) {
    throw new Error(`No network for chainId ${chainId}`);
  }

  const contract = Object.entries(network.deployments).find(
    ([, contractAddress]) =>
      contractAddress.toLowerCase() === address.toLowerCase(),
  );
  if (!contract) throw new Error(`No contract type for address ${address}`);
  return contract[0] as ContractType;
};
