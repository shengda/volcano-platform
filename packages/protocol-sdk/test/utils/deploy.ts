import { ethers } from "hardhat";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ChainId } from "../../src/types/ChainId";
import Safe, { SafeFactory } from "@safe-global/protocol-kit";
import { getAdapter } from "../../src";
import { Address } from "../../src/types/Address";
import {
  AutomationManager,
  AutomationManager__factory,
  BalanceTriggerResolver,
  IUniswapV2Pair,
  MintableERC20,
  randomAddress,
  TestUniswapV2Router,
  UniswapV2PriceOracle,
  IUniswapV2Factory__factory,
} from "@fountain/solidity";
import {
  ContractNetworkConfig,
  ContractNetworksConfig,
} from "@safe-global/protocol-kit/dist/src/types";
import { AbiCoder, Addressable, parseUnits } from "ethers";

export const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";
export const UNISWAP_V2_FACTORY = "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f";
export const UNISWAP_V2_ROUTER = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

export const automationManagerInterface =
  AutomationManager__factory.createInterface();
export const automationManagerABI = AutomationManager__factory.abi;
export async function deploySafeFactoryAndSingleton() {
  const safeSingleton = await ethers
    .getContractFactory("GnosisSafe")
    .then((contractFactory) => contractFactory.deploy());
  const safeProxyFactory = await ethers
    .getContractFactory("GnosisSafeProxyFactory")
    .then((contractFactory) => contractFactory.deploy());
  return { safeSingleton, safeProxyFactory };
}
export async function deployAutomationManager(): Promise<AutomationManager> {
  const automationManager =
    await ethers.getContractFactory("AutomationManager");
  return await automationManager.deploy(
    AUTOMATE_ADDRESS,
    randomAddress(),
    randomAddress(),
    randomAddress(),
  );
}
export async function deployBalanceTriggerResolver(): Promise<BalanceTriggerResolver> {
  const balanceTriggerResolver = await ethers.getContractFactory(
    "BalanceTriggerResolver",
  );
  return await balanceTriggerResolver.deploy();
}

export const deploySafeWithAutomation = async ({
  chainId,
  owners,
  threshold,
  automationManagerAddress,
  contractNetworks,
}: {
  chainId: ChainId;
  owners: string[];
  threshold: number;
  automationManagerAddress: Address;
  contractNetworks?: ContractNetworksConfig;
}): Promise<Safe> => {
  const safeFactory = await SafeFactory.create({
    ethAdapter: getAdapter(chainId),
    safeVersion: "1.3.0",
    contractNetworks,
  });
  return await safeFactory.deploySafe({
    safeAccountConfig: {
      owners,
      threshold,
      to: automationManagerAddress,
      data: automationManagerInterface.encodeFunctionData("enable"),
    },
    saltNonce: ((Math.random() * 1e5) >> 0).toString(),
  });
};
// Forked from mainnet
export const CONTRACT_NETWORK = {
  multiSendAddress: "0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761",
  safeSingletonAddress: "0xd9Db270c1B5E3Bd161E8c8503c55cEABeE709552",
  safeProxyFactoryAddress: "0xa6B71E26C5e0845f74c812102Ca7114b6a896AB2",
  multiSendCallOnlyAddress: "0x40A2aCCbd92BCA938b02010E17A5b8929b49130D",
  fallbackHandlerAddress: "0xf48f2B2d2a534e402487b3ee7C18c33Aec0Fe5e4",
  signMessageLibAddress: "",
  createCallAddress: "",
  simulateTxAccessorAddress: "",
} as const satisfies ContractNetworkConfig;

export const deployUniswapV2Pair = async (
  deployer: HardhatEthersSigner,
  token0Address: string | Addressable,
  token1Address: string | Addressable,
) => {
  const abiCoder = new AbiCoder();
  const address0Padded = abiCoder
    .encode(["address"], [token0Address])
    .slice(2, 66);
  const address1Padded = abiCoder
    .encode(["address"], [token1Address])
    .slice(2, 66);

  const tx = await deployer.sendTransaction({
    to: UNISWAP_V2_FACTORY,
    // 0xc9c65396 is the function signature for createPair
    data: `0xc9c65396${address0Padded}${address1Padded}`,
  });

  // const factoryInterface = new ethers.Interface(uniswapV2FactoryAbi);
  const factoryInterface = IUniswapV2Factory__factory.createInterface();
  const receipt = await tx.wait();
  if (!receipt) throw new Error("Failed to deploy Uniswap V2 pair");
  const pairCreatedLog = factoryInterface.decodeEventLog(
    "PairCreated",
    receipt!.logs[0].data!,
  );
  const pairAddress = pairCreatedLog[2];
  return ethers.getContractAt("IUniswapV2Pair", pairAddress);
};

export const deployAndSetupUniswapV2EqualPair = async (
  owner: HardhatEthersSigner,
) => {
  // deploy mock tokens
  const MintableERC20 = await ethers.getContractFactory("MintableERC20");
  const mockUSDC = await MintableERC20.deploy(
    [owner.address],
    [parseUnits("1000000", 6)],
    "Mock USDC",
    "USDC",
    6,
    owner.address,
  );
  const mockUSDT = await MintableERC20.deploy(
    [owner.address],
    [parseUnits("10000", 8)],
    "Mock USDT",
    "USDT",
    8,
    owner.address,
  );

  const mockWeth = await ethers
    .getContractFactory("TestWeth9")
    .then((contractFactory) => contractFactory.deploy());

  // deploy uniswap v2 pair
  const uniswapV2Pair = await deployUniswapV2Pair(
    owner,
    mockUSDC.target,
    mockUSDT.target,
  );

  // provide liquidity
  await mockUSDC
    .connect(owner)
    .transfer(uniswapV2Pair.target, parseUnits("40000", 6));
  await mockUSDT
    .connect(owner)
    .transfer(uniswapV2Pair.target, parseUnits("400", 8));

  await uniswapV2Pair.mint(owner.address);

  const uniswapV2Router = await ethers
    .getContractFactory("TestUniswapV2Router")
    .then((contractFactory) =>
      contractFactory.deploy(UNISWAP_V2_FACTORY, mockWeth.target),
    );

  return {
    mockUSDC,
    mockUSDT,
    mockWeth,
    uniswapV2Pair,
    uniswapV2Router,
  };
};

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
  // const uniswapV2PriceOracle = await deployUniswapV2Oracle();
  const uniswapV2PriceOracle = await ethers
    .getContractFactory("UniswapV2PriceOracle")
    .then((contractFactory) => contractFactory.deploy());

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
