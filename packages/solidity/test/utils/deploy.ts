import { ethers, upgrades } from "hardhat";
import {
  PolicyManager__factory,
  PolicyManager,
  AllowlistPolicy,
  SpendingLimitPolicy,
  SwapLimitPolicy,
  MultiSend,
  ExposedTriggerResolverLib,
  TestFalseResolver,
  TestTrueResolver,
  GnosisSafe,
  GnosisSafeProxyFactory,
  GnosisSafe__factory,
  TestSwapRouter,
  AutomationManager,
  BalanceTriggerResolver,
  TestWeth9,
} from "../../typechain-types";

import { parseEther, parseUnits, Signer } from "ethers";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { deployUniswapV2Pair, deployUniswapV2Router } from "./uniswapV2";
import { NULL_ADDRESS } from "../../constants";

export const policyManagerInterface = PolicyManager__factory.createInterface();

export type ContractContext = {
  policyManager: PolicyManager;
  safeProxyFactory: GnosisSafeProxyFactory;
  safeSingleton: GnosisSafe;
  allowlistPolicy: AllowlistPolicy;
  spendingLimitPolicy: SpendingLimitPolicy;
  multiSend: MultiSend;
  swapRouter: TestSwapRouter;
  swapLimitPolicy: SwapLimitPolicy;
  automationManager: AutomationManager;
  balanceTriggerResolver: BalanceTriggerResolver;
};

export type TriggerResolverLibContractContext = {
  balanceTriggerLib: ExposedTriggerResolverLib;
  trueResolverLib: TestTrueResolver;
  falseResolverLib: TestFalseResolver;
};

export async function deployContracts(
  zeroExExchangeProxy?: string,
  owner?: string,
): Promise<ContractContext> {
  const policyManager = await deployPolicyManager(owner);

  const allowlistPolicy = await deployAllowlistPolicy(policyManager);
  const { safeProxyFactory, safeSingleton } =
    await deploySafeFactoryAndSingleton();
  const policyManagerAddress = await policyManager.getAddress();
  const spendingLimitPolicy =
    await deploySpendingLimitPolicy(policyManagerAddress);

  const swapRouter = await deployTestSwapRouter();
  const swapRouterAddress = await swapRouter.getAddress();
  // NOTE: We are treating the test swap router as the 0x exchange proxy address for testing
  const swapLimitPolicy = await deploySwapLimitPolicy(
    policyManagerAddress,
    zeroExExchangeProxy ?? swapRouterAddress,
  );

  const automationManager = await deployAutomationManager();
  const balanceTriggerResolver = await deployBalanceTriggerResolver();

  const multiSend = await deployMultiSend();

  return {
    policyManager,
    allowlistPolicy,
    safeProxyFactory,
    safeSingleton,
    spendingLimitPolicy,
    multiSend,
    swapRouter,
    swapLimitPolicy,
    automationManager,
    balanceTriggerResolver,
  };
}

const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";

export async function deployAutomationManager(): Promise<AutomationManager> {
  const automationManager =
    await ethers.getContractFactory("AutomationManager");
  return await automationManager.deploy(
    AUTOMATE_ADDRESS,
    process.env.AUTOMATION_MANAGER_SECRETS_SIGNER ||
      "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
    process.env.AUTOMATION_MANAGER_AUTOMATION_SIGNER ||
      "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
    process.env.AUTOMATION_MANAGER_OWNER ||
      "0x53c50ba3De44A7030D8071c89ebe174f87ff6997",
  );
}
export async function deployBalanceTriggerResolver(): Promise<BalanceTriggerResolver> {
  const balanceTriggerResolver = await ethers.getContractFactory(
    "BalanceTriggerResolver",
  );
  return await balanceTriggerResolver.deploy();
}

export async function deployPolicyManager(owner?: string): Promise<any> {
  const policyManagerFactory = await ethers.getContractFactory("PolicyManager");
  const _owner = owner ?? "0xa7197dc88960e461F777Bf90bC695B2e15FA6138";
  const policyManager = await upgrades.deployProxy(
    policyManagerFactory,
    [_owner],
    {
      initializer: "initialize",
      kind: "transparent",
    },
  );

  await policyManager.waitForDeployment();
  return policyManager;
}

export async function deployTestSwapRouter(): Promise<TestSwapRouter> {
  const testSwapRouter = await ethers.getContractFactory("TestSwapRouter");
  return await testSwapRouter.deploy();
}

export async function deployTestWeth(): Promise<TestWeth9> {
  const testWeth = await ethers.getContractFactory("TestWeth9");
  return await testWeth.deploy();
}

export function deployAllowlistPolicy(
  policyManager: PolicyManager,
): Promise<AllowlistPolicy> {
  return policyManager
    .getAddress()
    .then((manager) =>
      ethers
        .getContractFactory("AllowlistPolicy")
        .then((f) => f.deploy(manager)),
    );
}

export async function deployErc20Contract(
  wallets: string[],
  amounts: bigint[],
  deployer?: Signer,
) {
  return await ethers
    .getContractFactory("TestERC20", deployer)
    .then((f) => f.deploy(wallets, amounts));
}

export async function deployCounterContract(deployer?: Signer) {
  return await ethers
    .getContractFactory("TestCounter", deployer)
    .then((f) => f.deploy());
}

export async function deployMultiSend() {
  return await ethers.getContractFactory("MultiSend").then((f) => f.deploy());
}

export async function deploySpendingLimitPolicy(policyManager: string) {
  return await ethers
    .getContractFactory("SpendingLimitPolicy")
    .then((f) => f.deploy(policyManager));
}

export async function deploySwapLimitPolicy(
  policyManager: string,
  exchangeProxy: string,
) {
  return await ethers
    .getContractFactory("SwapLimitPolicy")
    .then((f) => f.deploy(policyManager, exchangeProxy));
}

export async function deploySafeFactoryAndSingleton(deployer?: Signer) {
  const safeSingleton = await ethers
    .getContractFactory("GnosisSafe", deployer)
    .then((contractFactory) => contractFactory.deploy());

  const safeProxyFactory = await ethers
    .getContractFactory("GnosisSafeProxyFactory", deployer)
    .then((contractFactory) => contractFactory.deploy());

  return { safeSingleton, safeProxyFactory };
}

export async function deployExposedSpendingLimitPolicy(managerAddress: string) {
  return await ethers
    .getContractFactory("ExposedTestSpendingLimitPolicy")
    .then((f) => f.deploy(managerAddress));
}

export async function deployExposedMultiSpendDecoderLib() {
  return await ethers
    .getContractFactory("ExposedTestMultiSendDecoderLib")
    .then((f) => f.deploy());
}

export async function deployExposedZeroExLib() {
  return await ethers
    .getContractFactory("ExposedZeroExLib")
    .then((f) => f.deploy());
}

export async function deployExposedPolicyManager() {
  const initialOwner = "0xa7197dc88960e461F777Bf90bC695B2e15FA6138";
  return await ethers
    .getContractFactory("ExposedPolicyManager")
    .then((f) => f.deploy());
}

export async function deployBalanceTriggerLibAndTestContracts(): Promise<TriggerResolverLibContractContext> {
  const balanceTriggerLib: ExposedTriggerResolverLib = await ethers
    .getContractFactory("ExposedTriggerResolverLib")
    .then((f) => f.deploy());
  const trueResolverLib: TestTrueResolver = await ethers
    .getContractFactory("TestTrueResolver")
    .then((f) => f.deploy());
  const falseResolverLib: TestFalseResolver = await ethers
    .getContractFactory("TestFalseResolver")
    .then((f) => f.deploy());

  return {
    balanceTriggerLib,
    trueResolverLib,
    falseResolverLib,
  };
}

/**
 * Deploys and returns a `Safe` instance, with the given parameters.
 *
 * @param policyManager If specified, will enable this module for the `Safe`.
 */
export async function deploySafeWallet(
  safeProxyFactory: GnosisSafeProxyFactory,
  safeSingleton: GnosisSafe,
  owners: string[],
  threshold: number,
  deployer: Signer,
  policyManager?: PolicyManager,
): Promise<GnosisSafe> {
  let enableTxData = "0x";
  let implementationAddress = NULL_ADDRESS;
  if (policyManager !== undefined) {
    implementationAddress = await upgrades.erc1967.getImplementationAddress(
      await policyManager.getAddress(),
    );
    const policyManagerAddress = await policyManager.getAddress();
    enableTxData = policyManager.interface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]);
  }

  const setupTxData = safeSingleton.interface.encodeFunctionData("setup", [
    owners,
    threshold,
    implementationAddress,
    enableTxData,
    NULL_ADDRESS,
    NULL_ADDRESS,
    0,
    NULL_ADDRESS,
  ]);

  const singletonAddress = await safeSingleton.getAddress();
  const safeProxyTx = await safeProxyFactory
    .connect(deployer)
    .createProxyWithNonce(singletonAddress, setupTxData, 12312);

  const receipt = await safeProxyTx.wait();
  const walletAddress = receipt?.logs[0]?.address!;
  return GnosisSafe__factory.connect(walletAddress, deployer);
}

export const deployAndSetupUniswapV2PairAndTokens = async (
  owner: HardhatEthersSigner,
) => {
  // deploy mock tokens
  const TestERC20ChangeDecimal = await ethers.getContractFactory(
    "TestERC20ChangeDecimal",
  );
  const mockUSDC = await TestERC20ChangeDecimal.deploy(
    [owner.address],
    [parseUnits("1000000", 6)],
    "Mock USDC",
    "USDC",
    6,
  );
  const mockWeth = await deployTestWeth();
  await mockWeth.deposit({ value: parseEther("100"), from: owner });

  // deploy uniswap v2 pair
  const uniswapV2Pair = await deployUniswapV2Pair(
    owner,
    mockUSDC.target,
    mockWeth.target,
  );

  // provide liquidity
  await mockUSDC.transfer(uniswapV2Pair.target, parseUnits("40000", 6));
  await mockWeth.transfer(uniswapV2Pair.target, parseUnits("10", 18));
  await uniswapV2Pair.mint(owner.address);

  const uniswapV2Router = await deployUniswapV2Router(
    await mockWeth.getAddress(),
  );

  return {
    mockUSDC,
    mockWeth,
    uniswapV2Pair,
    uniswapV2Router,
  };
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
  const mockWeth = await deployTestWeth();
  console.log("deployed two individuals");
  // deploy uniswap v2 pair
  const uniswapV2Pair = await deployUniswapV2Pair(
    owner,
    mockUSDC.target,
    mockUSDT.target,
  );

  console.log(
    "uniswapV2Pair",
    await uniswapV2Pair.getAddress(),
    uniswapV2Pair.target,
  );
  // provide liquidity
  await mockUSDC
    .connect(owner)
    .transfer(uniswapV2Pair.target, parseUnits("40000", 6));
  await mockUSDT
    .connect(owner)
    .transfer(uniswapV2Pair.target, parseUnits("400", 8));

  await uniswapV2Pair.mint(owner.address);

  const uniswapV2Router = await deployUniswapV2Router(
    await mockWeth.getAddress(),
  );

  return {
    mockUSDC,
    mockUSDT,
    mockWeth,
    uniswapV2Pair,
    uniswapV2Router,
  };
};

export const deployUniswapV2Oracle = async (owner: HardhatEthersSigner) => {
  const UniswapV2PriceOracle = await ethers.getContractFactory(
    "UniswapV2PriceOracle",
  );
  return await UniswapV2PriceOracle.deploy();
};
