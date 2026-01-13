import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";

import { ChainId } from "../../src/types/ChainId";
import { ethers, upgrades } from "hardhat";
import { getToken } from "@fountain/solidity/test/utils/addLiquidityToCurve";
import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import { deploySafeAccount } from "../utils/crypto";
import { getHealthFactor } from "@fountain/web3-functions/web3-functions/automation-manager/utils";
import { expect } from "chai";
import {
  ERC20__factory,
  IStableSwap__factory,
  Safe,
  signAndExecSafeTransaction,
} from "@fountain/solidity";
import { provideLiquidityToStableSwap } from "@fountain/solidity/test/utils/addLiquidityToCurve";
import {
  generateHealthFactorTransaction,
  removePositionForHealthFactor,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/health-factor";

import { HDNodeWallet, Wallet, formatUnits, parseEther } from "ethers";
import {
  NATIVE_CURRENCY_ADDRESS,
  setContractAddress,
  setProvider,
} from "../../src";
import { Address } from "../../src/types/Address";
import { encodeMulti } from "ethers-multisend";
import {
  CollatManagement,
  CollatManagementRemovePosition,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";

const HEALTH_FACTOR_ABI_HELPERS = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function safeIncreaseAllowance(address token, uint256 amount)",
  "function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)",
  "function borrow(address asset,uint256 amount,uint256 interestRateMode,uint16 referralCode,address onBehalfOf)",
];

const WETH_ADDRESS = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"; // WETH address on Ethereum mainnet
const AAVE_V3_POOL = "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2";
const AAVE_V3_ORACLE = "0x54586bE62E3c3580375aE3723C145253060Ca0C2";
const STABLE_SWAP_POOL_ADDRESS = "0x5f6c431ac417f0f430b84a666a563fabe681da94";

describe("CollateralManager", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let safeAccountContract: Safe;
  let safeAddress!: Address;
  let chainId: ChainId;
  let SNAPSHOT_ID!: unknown;

  before(async () => {
    PROVIDER = ethers.provider;
    // PROVIDER.send("hardhat_reset");
    const network = await PROVIDER.getNetwork();
    chainId = ChainId.ofIntOrThrow(network.chainId);

    setProvider(chainId, PROVIDER);

    OWNERS = Array.from({ length: 5 }, () => Wallet.createRandom(PROVIDER));

    await Promise.all(
      OWNERS.map((owner) => {
        return PROVIDER.send("hardhat_setBalance", [
          owner.address,
          "0x" + parseEther("100000").toString(16),
        ]);
      }),
    );

    const ownerAddresses = OWNERS.map((owner) => owner.address);
    const contracts = await deployContracts();

    const policyManagerContract = contracts.policyManager;
    const spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    const allowlistPolicyContract = contracts.allowlistPolicy;
    const swapPolicyContract = contracts.swapLimitPolicy;

    const policyManagerAddress = Address.ofStringOrThrow(
      await policyManagerContract.getAddress(),
    );
    const spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    const allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    const swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );

    setContractAddress(chainId, "policyManager", policyManagerAddress);
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

    const proxyAddress = await contracts.policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(proxyAddress);
    const enablePolicyManagerData =
      contracts.policyManager.interface.encodeFunctionData("enable", [
        proxyAddress,
      ]);

    safeAccountContract = await deploySafeAccount(
      OWNERS[0],
      contracts.safeSingleton,
      contracts.safeProxyFactory,
      ownerAddresses,
      1,
      implementationAddress,
      enablePolicyManagerData,
    );
    safeAddress = Address.ofStringOrThrow(
      await safeAccountContract.getAddress(),
    );
    await PROVIDER.send("hardhat_setBalance", [
      await safeAccountContract.getAddress(),
      "0x" + parseEther("100000").toString(16),
    ]);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  async function setup(nonceOverride?: number) {
    // we first need to actually set up a position
    // so provide a bit of collateral and borrow some debt
    const depositAmount = parseEther("1");
    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);
    const wethAbi = [
      "function deposit() payable",
      "function approve(address spender, uint256 amount) public returns (bool)",
    ];

    const weth = new ethers.Interface(wethAbi);
    const depositWethData = weth.encodeFunctionData("deposit", []);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      depositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      WETH_ADDRESS,
      depositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "900000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: WETH_ADDRESS,
        data: depositWethData,
        value: parseEther("3").toString(),
        operation: 0,
      },
      {
        to: WETH_ADDRESS,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);
    const nonce = nonceOverride ?? 0;

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce: nonceOverride ?? 0,
    };

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);
    return nonce + 1;
  }

  it("target below current", async () => {
    await setup();
    const args: CollatManagement = {
      lendingProtocol: "aave_v3",
      targetHealthFactor: 1,
      missingTopUpBalanceMode: "currentBalance",
      collateralToken: WETH_ADDRESS,
      collatTokenDecimals: 18,
      lendingPoolAddress: AAVE_V3_POOL,
      oracleAddress: AAVE_V3_ORACLE,
    };

    const wethBalanceBefore = await ERC20__factory.connect(
      WETH_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    const result = await generateHealthFactorTransaction({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: 0,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce: 1,
    };

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const wethBalanceAfter = await ERC20__factory.connect(
      WETH_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );
    expect(wethBalanceAfter).to.be.greaterThan(wethBalanceBefore);
  });

  it("target above current", async () => {
    await setup();
    const args: CollatManagement = {
      targetHealthFactor: 4,
      missingTopUpBalanceMode: "currentBalance",
      collateralToken: WETH_ADDRESS,
      collatTokenDecimals: 18,
      lendingProtocol: "aave_v3",
      lendingPoolAddress: AAVE_V3_POOL,
      oracleAddress: AAVE_V3_ORACLE,
    };

    const wethBalanceBefore = await ERC20__factory.connect(
      WETH_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    const result = await generateHealthFactorTransaction({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce: 1,
    };

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const wethBalanceAfter = await ERC20__factory.connect(
      WETH_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );
    expect(wethBalanceAfter).to.be.lessThan(wethBalanceBefore);
  });

  it("target above current USDC", async () => {
    // first get some usdc
    const usdcAddy = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
    let nonce = 0;
    await getToken({
      tokenAddy: usdcAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
    });
    nonce += 1;

    const usdcBalance = await ERC20__factory.connect(
      usdcAddy,
      PROVIDER,
    ).balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      usdcBalance,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      usdcAddy,
      usdcBalance,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "900000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: usdcAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    const args: CollatManagement = {
      targetHealthFactor: 1.75,
      missingTopUpBalanceMode: "currentBalance",
      collateralToken: usdcAddy,
      collatTokenDecimals: 6,
      lendingProtocol: "aave_v3",
      lendingPoolAddress: AAVE_V3_POOL,
      oracleAddress: AAVE_V3_ORACLE,
    };

    const usdcBalanceBefore = await ERC20__factory.connect(
      usdcAddy,
      PROVIDER,
    ).balanceOf(safeAddress);

    const result = await generateHealthFactorTransaction({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: result.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const usdcBalanceAfter = await ERC20__factory.connect(
      usdcAddy,
      PROVIDER,
    ).balanceOf(safeAddress);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );

    expect(usdcBalanceAfter).to.be.greaterThan(usdcBalanceBefore);
  });

  it("target below current with eth", async () => {
    await setup();

    const args: CollatManagement = {
      targetHealthFactor: 3,
      missingTopUpBalanceMode: "currentBalance",
      collateralToken: NATIVE_CURRENCY_ADDRESS,
      collatTokenDecimals: 18,
      lendingProtocol: "aave_v3",
      lendingPoolAddress: AAVE_V3_POOL,
      oracleAddress: AAVE_V3_ORACLE,
    };

    const result = await generateHealthFactorTransaction({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce: 1,
    };

    const ethBalanceBefore = await PROVIDER.getBalance(safeAddress);

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );
    const ethBalanceAfter = await PROVIDER.getBalance(safeAddress);
    expect(ethBalanceAfter).to.be.greaterThan(ethBalanceBefore);
  });

  it("target above current with eth", async () => {
    await setup();

    const args: CollatManagement = {
      targetHealthFactor: 4,
      missingTopUpBalanceMode: "currentBalance",
      collateralToken: NATIVE_CURRENCY_ADDRESS,
      collatTokenDecimals: 18,
      lendingProtocol: "aave_v3",
      lendingPoolAddress: AAVE_V3_POOL,
      oracleAddress: AAVE_V3_ORACLE,
    };

    const result = await generateHealthFactorTransaction({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce: 1,
    };

    const ethBalanceBefore = await PROVIDER.getBalance(safeAddress);

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );
    const ethBalanceAfter = await PROVIDER.getBalance(safeAddress);
    expect(ethBalanceAfter).to.be.lessThan(ethBalanceBefore);
  });

  // mock a position on aave
  // also have a position on curve
  // then sometimes remove the position from curve to help aave position
  it("curve and aave - has enough balance to not withdraw position from curve", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenAAddy = (await stableSwap.coins(0)) as `0x${string}`;
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenA = await ERC20__factory.connect(tokenAAddy, ethers.provider);
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);
    let nonce = await provideLiquidityToStableSwap({
      nonce: 0,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys: OWNERS,
      stableSwap,
      safeAddress,
      safeAccount: safeAccountContract,
    });
    // nonce = await setup(nonce);
    const liquidityAtBeginning = await ERC20__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    ).balanceOf(safeAddress);

    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.0033").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "9000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    // give it a nice boost of token B so it has enough to remove
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
    });
    nonce += 1;

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 1.75,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      coinIndex: 1,
      numCoins: 2,
      collateralToken: tokenBAddy,
      lendingProtocol: "aave_v3",
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: ["undercollat"],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.lessThan(
      args.targetHealthFactor,
    );

    const result = await removePositionForHealthFactor({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: result.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.00001,
    );

    const liquidityAtEnd = await ERC20__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    ).balanceOf(safeAddress);

    expect(liquidityAtEnd).to.be.equal(liquidityAtBeginning);
  });

  it("curve and aave - pull everything from curve", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenAAddy = (await stableSwap.coins(0)) as `0x${string}`;
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenA = await ERC20__factory.connect(tokenAAddy, ethers.provider);
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);
    let nonce = await provideLiquidityToStableSwap({
      nonce: 0,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys: OWNERS,
      stableSwap,
      safeAddress,
      safeAccount: safeAccountContract,
    });
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.0033").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "9000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    const currentTokenBBalance = await tokenB.balanceOf(safeAddress);
    // we want to ensure we are purely withdrawing from curve to fix our health factor for this particular test
    expect(currentTokenBBalance).to.eq(0);

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 1.2,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      lendingProtocol: "aave_v3",
      coinIndex: 1,
      numCoins: 2,
      collateralToken: tokenBAddy,
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: ["undercollat"],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.lessThan(
      args.targetHealthFactor,
    );

    const resultWithdraw = await removePositionForHealthFactor({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: resultWithdraw.to,
      data: resultWithdraw.data,
      value: "0",
      operation: resultWithdraw.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.001,
    );
  });

  it("curve and aave - pull some from safe's balance and some from curve", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenAAddy = (await stableSwap.coins(0)) as `0x${string}`;
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenA = await ERC20__factory.connect(tokenAAddy, ethers.provider);
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);

    let nonce = 0;
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.1").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "220000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    // now that we've poured hella money in the aave pool, lets get some more tokenB
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.01").toString(),
    });
    nonce += 1;

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 7,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      coinIndex: 1,
      lendingProtocol: "aave_v3",
      numCoins: 2,
      collateralToken: tokenBAddy,
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: ["undercollat"],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.lessThan(
      args.targetHealthFactor,
    );

    try {
      await removePositionForHealthFactor({
        transactionArgs: JSON.stringify(args),
        safeAddress,
        provider: PROVIDER,
        chainId: 1,
      });
      // kind of a hacky solution to assert throw but couldnt get the `.to.throw` to work
      throw new Error("Should have thrown");
    } catch (e) {
      expect(e).to.be.instanceOf(Error);
      expect(e.message).to.equal("Not enough liquidity to remove");
    }

    // so now we try again with having some liquidity provided
    nonce = await provideLiquidityToStableSwap({
      nonce,
      tokenAAddy,
      tokenBAddy,
      tokenA,
      tokenB,
      ownerKeys: OWNERS,
      stableSwap,
      safeAddress,
      safeAccount: safeAccountContract,
    });

    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.0033").toString(),
    });
    nonce += 1;

    const resultFinal = await removePositionForHealthFactor({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const newestTx = {
      to: resultFinal.to,
      data: resultFinal.data,
      value: "0",
      operation: resultFinal.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    const tokenBBalanceRightBefore = await tokenB.balanceOf(safeAddress);
    // ensure we have some balace tokenB balance before
    expect(tokenBBalanceRightBefore).to.be.gt(0);
    const liquidityBefore = await ERC20__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        newestTx,
      )
    ).wait(1);

    const healthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(Number(healthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.1,
    );

    // here we want to make sure that we maximally drained the safe before removing the position
    const finalTokenBBalance = formatUnits(
      await tokenB.balanceOf(safeAddress),
      6,
    );
    expect(Number(finalTokenBBalance)).to.be.lt(10); // less than 10 dollars left, due to our margin approximation

    const liquidityAfter = await ERC20__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      PROVIDER,
    ).balanceOf(safeAddress);

    expect(liquidityAfter).to.be.gt(0);
    expect(liquidityAfter).to.be.lt(liquidityBefore);
  });

  it("fail if not enough in safe and not enabled pull from", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);

    let nonce = 0;
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.1").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "220000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    // now that we've poured hella money in the aave pool, lets get some more tokenB
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.01").toString(),
    });
    nonce += 1;

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 7,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      coinIndex: 1,
      lendingProtocol: "aave_v3",
      numCoins: 2,
      collateralToken: tokenBAddy,
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: [],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.lessThan(
      args.targetHealthFactor,
    );

    try {
      await removePositionForHealthFactor({
        transactionArgs: JSON.stringify(args),
        safeAddress,
        provider: PROVIDER,
        chainId: 1,
      });
      // kind of a hacky solution to assert throw but couldnt get the `.to.throw` to work
      throw new Error("Should have thrown");
    } catch (e) {
      expect(e).to.be.instanceOf(Error);
      expect(e.message).to.equal(
        "Didn't have enough funds to remove position and didn't enable 'pull from' feature",
      );
    }
  });

  it("leak into safe because feed into is turned off", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);

    let nonce = 0;
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.1").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "110000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 1.5,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      coinIndex: 1,
      lendingProtocol: "aave_v3",
      numCoins: 2,
      collateralToken: tokenBAddy,
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: [],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.greaterThan(
      args.targetHealthFactor,
    );

    const result = await removePositionForHealthFactor({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const finalTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: result.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    const tokenBBalanceBefore = await tokenB.balanceOf(safeAddress);

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        finalTx,
      )
    ).wait(1);

    const finalTokenBBalance = await tokenB.balanceOf(safeAddress);
    const finalHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(finalTokenBBalance).to.be.greaterThan(tokenBBalanceBefore);
    expect(Number(finalHealthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.1,
    );
  });

  it("feed into position because feed into is turned on", async () => {
    const stableSwap = IStableSwap__factory.connect(
      STABLE_SWAP_POOL_ADDRESS,
      ethers.provider,
    );
    const tokenBAddy = (await stableSwap.coins(1)) as `0x${string}`;
    const tokenB = await ERC20__factory.connect(tokenBAddy, ethers.provider);

    let nonce = 0;
    await getToken({
      tokenAddy: tokenBAddy,
      safeAddress,
      nonce,
      safeAccount: safeAccountContract,
      ownerKeys: OWNERS,
      overrideAmount: parseEther("0.1").toString(),
    });
    nonce += 1;

    const tokenBDepositAmount = await tokenB.balanceOf(safeAddress);

    const iface = new ethers.Interface(HEALTH_FACTOR_ABI_HELPERS);

    const increaseAllowanceData = iface.encodeFunctionData("approve", [
      AAVE_V3_POOL,
      tokenBDepositAmount,
    ]);

    const depositData = iface.encodeFunctionData("supply", [
      tokenBAddy,
      tokenBDepositAmount,
      safeAddress,
      0,
    ]);

    const wbtcAddress = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599";

    const borrowBtcData = iface.encodeFunctionData("borrow", [
      wbtcAddress,
      "110000",
      2,
      0,
      safeAddress,
    ]);

    const allTxs = [
      {
        to: tokenBAddy,
        data: increaseAllowanceData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: depositData,
        value: "0",
        operation: 0,
      },
      {
        to: AAVE_V3_POOL,
        data: borrowBtcData,
        value: "0",
        operation: 0,
      },
    ];

    const multiSendData = encodeMulti(allTxs);

    const collatTx = {
      to: multiSendData.to,
      data: multiSendData.data,
      value: "0",
      operation: 1,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        collatTx,
      )
    ).wait(1);

    const initialHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    const args: CollatManagementRemovePosition = {
      targetHealthFactor: 1.5,
      positionPoolAddress: STABLE_SWAP_POOL_ADDRESS,
      positionProtocol: "curve",
      coinIndex: 1,
      lendingProtocol: "aave_v3",
      numCoins: 2,
      collateralToken: tokenBAddy,
      oracleAddress: AAVE_V3_ORACLE,
      collatTokenDecimals: 6,
      lendingPoolAddress: AAVE_V3_POOL,
      removeOrFeedOn: ["overcollat"],
      liquidityRemovalSlippage: 0.01,
    };

    expect(Number(initialHealthFactor.parsedHealthFactor)).to.be.greaterThan(
      args.targetHealthFactor,
    );

    const result = await removePositionForHealthFactor({
      transactionArgs: JSON.stringify(args),
      safeAddress,
      provider: PROVIDER,
      chainId: 1,
    });

    const finalTx = {
      to: result.to,
      data: result.data,
      value: "0",
      operation: result.operation,
      safeTxGas: 10_000_000,
      baseGas: 0,
      gasPrice: 1,
      gasToken: ethers.ZeroAddress,
      refundReceiver: safeAddress,
      nonce,
    };
    nonce += 1;

    const tokenBBalanceBefore = await tokenB.balanceOf(safeAddress);

    await (
      await signAndExecSafeTransaction(
        safeAccountContract,
        [OWNERS[0]],
        finalTx,
      )
    ).wait(1);

    const finalTokenBBalance = await tokenB.balanceOf(safeAddress);

    const finalHealthFactor = await getHealthFactor({
      lendingPoolAddress: AAVE_V3_POOL,
      userAddress: safeAddress,
      provider: PROVIDER,
    });

    expect(finalTokenBBalance).to.be.gte(tokenBBalanceBefore);
    expect(Number(finalHealthFactor.parsedHealthFactor)).to.be.closeTo(
      args.targetHealthFactor,
      0.1,
    );
  });
});
