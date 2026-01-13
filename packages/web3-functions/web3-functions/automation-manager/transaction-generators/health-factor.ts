import { StaticJsonRpcProvider } from "@ethersproject/providers";
import {
  CollatManagement,
  CollatManagementRemovePositionSchema,
  CollatManagementSchema,
  MissingTopUpBalanceMode,
  Tx,
} from "./types";
import { AbiCoder, Contract, Interface, parseEther, Provider } from "ethers";
import { encodeMulti } from "ethers-multisend";

import { getHealthFactor, HealthFactorInfo } from "../utils";
import BN from "bignumber.js";
import {
  CHAIN_ID_TO_WETH,
  ERC20_ABI,
  HEALTH_FACTOR_ABI_HELPERS,
  NATIVE_CURRENCY_ADDRESS_W3_FUNC,
  ORACLE_ABI,
  STABLE_SWAP_ABI,
  WETH_ABI,
} from "../constants";

const abiCoder = AbiCoder.defaultAbiCoder();

interface GenerateHealthFactorArgs {
  transactionArgs: CollatManagement;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  chainId: number;
}

/**
 * Given a target health factor, will deposit and withdraw collateral to maintain the health factor
 * first edition, just allow user to specify which assets are ok to deposit
 * and which assets are ok to withdraw
 * Maybe even for first edition, only do 1 asset, so its deterministic in terms of what is your next action.
 * NOTE: this will only work for aave v3 first
 */
export const generateHealthFactorTransaction = async ({
  transactionArgs,
  safeAddress,
  provider,
  chainId,
}: {
  transactionArgs: string;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  chainId: number;
}): Promise<Tx> => {
  // Parse transaction arguments

  const parsedArgs = CollatManagementSchema.parse(JSON.parse(transactionArgs));
  const { tx } = await generateHealthFactorTransactionInner({
    transactionArgs: parsedArgs,
    safeAddress,
    provider,
    chainId,
  });
  return tx;
};

// if the token is ETH, then we actually want to convert to weth first (or weth -> eth if a withdraw)
// so define a new function which includes that step
const generateHealthFactorForETH = async ({
  transactionArgs,
  safeAddress,
  provider,
  chainId,
}: GenerateHealthFactorArgs) => {
  const wethAddy = CHAIN_ID_TO_WETH[chainId];
  if (!wethAddy) {
    throw new Error(`No WETH address for chainId ${chainId}`);
  }

  const txForWeth = await generateHealthFactorTransactionInner({
    transactionArgs: {
      ...transactionArgs,
      collateralToken: wethAddy,
    },
    safeAddress,
    provider,
    chainId,
  });
  let multisendTx;
  const wethIface = new Interface(WETH_ABI);
  if (txForWeth.type === "deposit") {
    const ethToWethTx = wethIface.encodeFunctionData("deposit", []);
    multisendTx = encodeMulti([
      { to: wethAddy, value: txForWeth.amount, data: ethToWethTx },
      txForWeth.tx,
    ]);
  } else {
    const wethToEth = wethIface.encodeFunctionData("withdraw", [
      txForWeth.amount,
    ]);
    multisendTx = encodeMulti([
      txForWeth.tx,
      { to: wethAddy, value: "0", data: wethToEth },
    ]);
  }
  const tx = {
    ...multisendTx,
    operation: multisendTx.operation ?? (1 as const),
  };
  return { tx, amount: txForWeth.amount, type: txForWeth.type };
};

// there are various modes
const getActualAmountToDeposit = async ({
  collateralToken,
  safeAddress,
  provider,
  collatChangeAmount,
  missingTopUpBalanceMode,
}: {
  collateralToken: string;
  safeAddress: string;
  provider: Provider;
  collatChangeAmount: string;
  missingTopUpBalanceMode: MissingTopUpBalanceMode;
}) => {
  // need to validate against how much they currently have.
  // dont want it to be all or nothing where you either perfectly reach your health factor or make no progress towards it
  // strategy is: try to use exact number if u have enough. if u dont theres 2 modes:
  // 1. fallback to current balance
  // 2. assume that you nearly have enough (ie we did some approximations and we should nearly be there)
  // and so we can assume our approx was within 2%
  const currentBalance = await getBalance(
    collateralToken,
    safeAddress,
    provider as Provider,
  );
  const currentBalanceBN = new BN(currentBalance);
  const collatChangeAmountBN = new BN(collatChangeAmount);
  let balanceToTransfer;
  if (currentBalanceBN.gt(collatChangeAmountBN)) {
    balanceToTransfer = collatChangeAmount;
  } else {
    if (missingTopUpBalanceMode === "currentBalance") {
      console.log(
        "Not enough balance to transfer, using max current balance to get as close as possible instead",
      );
      balanceToTransfer = currentBalance;
    } else {
      console.log(
        "Using 99% of collatChangeAmount to get as close as possible",
        collatChangeAmount,
      );
      balanceToTransfer = collatChangeAmountBN.multipliedBy(0.99).toFixed(0); // assume that we nearly have enough
    }
  }
  return balanceToTransfer;
};

const depositCollateralFromSafe = async ({
  collatChangeAmount,
  collateralToken,
  lendingPoolAddress,
  safeAddress,
  provider,
  missingTopUpBalanceMode,
}: {
  collatChangeAmount: string;
  collateralToken: string;
  lendingPoolAddress: string;
  safeAddress: string;
  provider: Provider;
  missingTopUpBalanceMode: MissingTopUpBalanceMode;
}) => {
  const erc20face = new Interface(ERC20_ABI);
  const healthFactorIface = new Interface(HEALTH_FACTOR_ABI_HELPERS);
  const balanceToTransfer = await getActualAmountToDeposit({
    collateralToken,
    safeAddress,
    provider: provider as Provider,
    collatChangeAmount,
    missingTopUpBalanceMode,
  });

  const increaseAllowanceData = erc20face.encodeFunctionData("approve", [
    lendingPoolAddress,
    balanceToTransfer,
  ]);

  const depositData = healthFactorIface.encodeFunctionData("supply", [
    collateralToken,
    balanceToTransfer,
    safeAddress,
    0,
  ]);

  const tx = encodeMulti([
    { to: collateralToken, value: "0", data: increaseAllowanceData },
    { to: lendingPoolAddress, value: "0", data: depositData },
  ]);
  return {
    tx: { ...tx, operation: (tx.operation ?? 1) as 0 | 1 },
    amount: collatChangeAmount.toString(),
    type: "deposit" as const,
  };
};

const generateHealthFactorTransactionInner = async ({
  transactionArgs,
  safeAddress,
  provider,
  chainId,
}: GenerateHealthFactorArgs): Promise<{
  tx: Tx;
  amount: string;
  type: "deposit" | "withdraw";
}> => {
  const {
    collateralToken,
    lendingPoolAddress,
    oracleAddress,
    targetHealthFactor,
    collatTokenDecimals,
  } = transactionArgs;

  if (collateralToken === NATIVE_CURRENCY_ADDRESS_W3_FUNC) {
    return generateHealthFactorForETH({
      transactionArgs,
      safeAddress,
      provider,
      chainId,
    });
  }

  const { addingCollateral, collatChangeAmount } = await getCollatChangeAmount({
    lendingPoolAddress,
    safeAddress,
    collateralToken,
    oracleAddress,
    targetHealthFactor,
    collatTokenDecimals,
    provider: provider as Provider,
  });

  const iface = new Interface(HEALTH_FACTOR_ABI_HELPERS);

  if (addingCollateral) {
    return await depositCollateralFromSafe({
      collateralToken,
      safeAddress,
      provider: provider as Provider,
      collatChangeAmount,
      lendingPoolAddress,
      missingTopUpBalanceMode: transactionArgs.missingTopUpBalanceMode,
    });
  } else {
    const withdrawTx = {
      to: lendingPoolAddress,
      value: "0",
      data: iface.encodeFunctionData("withdraw", [
        collateralToken,
        collatChangeAmount.toString(),
        safeAddress,
      ]),
      operation: 0 as const,
    };

    return {
      tx: withdrawTx,
      amount: collatChangeAmount.toString(),
      type: addingCollateral ? "deposit" : "withdraw",
    };
  }
};

export const removePositionForHealthFactor = async ({
  transactionArgs,
  safeAddress,
  provider,
  chainId,
}: {
  transactionArgs: string;
  safeAddress: string;
  provider: StaticJsonRpcProvider | Provider;
  chainId: number;
}): Promise<Tx> => {
  const parsedArgs = CollatManagementRemovePositionSchema.parse(
    JSON.parse(transactionArgs),
  );
  const {
    collateralToken,
    positionPoolAddress,
    coinIndex,
    numCoins,
    removeOrFeedOn,
    liquidityRemovalSlippage,
  } = parsedArgs;

  // see how much token we need to
  const { addingCollateral, collatChangeAmount } = await getCollatChangeAmount({
    ...parsedArgs,
    safeAddress,
    provider: provider as Provider,
  });
  const collatChangeAmountBN = new BN(collatChangeAmount);

  if (addingCollateral) {
    console.log("Had enough balance to begin with");
    // 1 check how much we currently have
    const currentBalance = await getBalance(
      collateralToken,
      safeAddress,
      provider as Provider,
    );
    const currentBalanceBN = new BN(currentBalance.toString());

    // if we have enough, then dont need to remove position
    if (currentBalanceBN.gt(collatChangeAmountBN)) {
      const { tx } = await depositCollateralFromSafe({
        collateralToken,
        safeAddress,
        provider: provider as Provider,
        collatChangeAmount,
        lendingPoolAddress: parsedArgs.lendingPoolAddress,
        missingTopUpBalanceMode: "currentBalance",
      });
      return tx;
    } else if (removeOrFeedOn.includes("undercollat")) {
      console.log(
        "Not enough balance to remove, removing position instead",
        currentBalanceBN.toString(),
      );
      // 2 get the diff and min(removePosition, collatChangeAmount)
      const amountToRemove = collatChangeAmountBN.minus(currentBalanceBN).abs();
      // calculate how much to remove from curve
      const stableSwapIFace = new Interface(STABLE_SWAP_ABI);

      // in order to guess how much liquidity we need to remove, first get how much we would get if we deposited
      // then do the inverse
      const coinAmounts = Array.from({ length: numCoins }, (_, index) =>
        index === coinIndex ? amountToRemove.toString() : "0",
      );
      const calcTokenAmountData = stableSwapIFace.encodeFunctionData(
        "calc_token_amount",
        [coinAmounts, false],
      );
      const calcedToken = await provider.call({
        to: positionPoolAddress,
        data: calcTokenAmountData,
      });
      const lPToBurnForCollatChangeAmountBN = new BN(
        abiCoder.decode(["uint256"], calcedToken)[0].toString(),
      );
      const currLiquidity = await getBalance(
        positionPoolAddress,
        safeAddress,
        provider as Provider,
      );
      const currLiquidityBN = new BN(currLiquidity.toString());

      if (lPToBurnForCollatChangeAmountBN.gt(currLiquidityBN)) {
        // TODO if we want to support the case where not enough liquidity to remove to improve health factor, we can instead
        // pipe in the margin value to use that instead
        throw new Error("Not enough liquidity to remove");
      }

      // we want to remove from the pool to fuel the health factor improvement
      const withdrawTx = {
        to: positionPoolAddress,
        value: "0",
        data: stableSwapIFace.encodeFunctionData("remove_liquidity_one_coin", [
          lPToBurnForCollatChangeAmountBN.toString(),
          coinIndex,
          amountToRemove.multipliedBy(1 - liquidityRemovalSlippage).toFixed(0),
        ]),
        operation: 0 as const,
      };

      // and actually remove the collateral
      const txForHealthFactor = await generateHealthFactorTransactionInner({
        transactionArgs: {
          ...parsedArgs,
          // we can assume that our calculations above are close, so we given that when we compile this followup task
          // there won't yet be the new balance, we want to just ASSUME that in the real time transaction there will be enough
          // balance to cover the collateral change
          missingTopUpBalanceMode: "margin",
        },
        chainId,
        safeAddress,
        provider: provider as Provider,
      });
      const finalTx = encodeMulti([withdrawTx, txForHealthFactor.tx]);
      return { ...finalTx, operation: finalTx.operation ?? 1 };
    } else {
      throw new Error(
        "Didn't have enough funds to remove position and didn't enable 'pull from' feature",
      );
    }
  } else {
    // TODO consider eth
    const healthFactorIFace = new Interface(HEALTH_FACTOR_ABI_HELPERS);
    const withdrawTx = {
      to: parsedArgs.lendingPoolAddress,
      value: "0",
      data: healthFactorIFace.encodeFunctionData("withdraw", [
        collateralToken,
        collatChangeAmount.toString(),
        safeAddress,
      ]),
      operation: 0 as const,
    };
    // if feeding into position pool is enabled, then first withdraw then send forth to position pool
    if (parsedArgs.removeOrFeedOn.includes("overcollat")) {
      const erc20face = new Interface(ERC20_ABI);
      const increaseAllowanceData = erc20face.encodeFunctionData("approve", [
        positionPoolAddress,
        collatChangeAmount.toString(),
      ]);
      const increaseAllowanceTx = {
        to: collateralToken,
        value: "0",
        data: increaseAllowanceData,
        operation: 0 as const,
      };
      const stableSwapIface = new Interface(STABLE_SWAP_ABI);
      const coinAmounts = Array.from({ length: numCoins }, (_, index) =>
        // TODO maybe only do a margin (99%) in case withdraws less
        index === coinIndex ? collatChangeAmount : "0",
      );

      const addLiquidityData = stableSwapIface.encodeFunctionData(
        "add_liquidity",
        [coinAmounts, 0], // TODO SLIPPAGE
      );
      const addLiquidityTx = {
        to: positionPoolAddress,
        value: "0",
        data: addLiquidityData,
        operation: 0 as const,
      };
      const multiTx = encodeMulti([
        // first withdraw
        withdrawTx,
        // then increase allowance
        increaseAllowanceTx,
        // then add liquidity
        addLiquidityTx,
      ]);
      return { ...multiTx, operation: multiTx.operation ?? 1 };
    } else {
      // otherwise just withdraw
      return withdrawTx;
    }
  }
};

/////////////
// Helpers //
/////////////

const getPriceInBaseAsset = async ({
  oracleAddress,
  assetAddress,
  provider,
}: {
  oracleAddress: string;
  assetAddress: string;
  provider: Provider;
}) => {
  const oracle = new Contract(oracleAddress, ORACLE_ABI, provider);
  const price = await oracle.getAssetPrice?.(assetAddress);
  return price;
};

const getBalance = async (
  token: string,
  address: string,
  provider: Provider,
) => {
  if (token === NATIVE_CURRENCY_ADDRESS_W3_FUNC) {
    return (await provider.getBalance(address)).toString();
  }
  const iface = new Interface(ERC20_ABI);
  const calledData = await provider.call({
    to: token,
    data: iface.encodeFunctionData("balanceOf", [address]),
  });
  return abiCoder.decode(["uint256"], calledData)[0].toString();
};

const getCollatChangeAmount = async ({
  lendingPoolAddress,
  safeAddress,
  collateralToken,
  oracleAddress,
  targetHealthFactor,
  collatTokenDecimals,
  provider,
}: {
  lendingPoolAddress: string;
  safeAddress: string;
  collateralToken: string;
  oracleAddress: string;
  targetHealthFactor: number;
  collatTokenDecimals: number;
  provider: Provider;
}) => {
  const healthFactorInfo = await getHealthFactor({
    lendingPoolAddress,
    userAddress: safeAddress,
    provider,
  });

  const assetPrice = await getPriceInBaseAsset({
    oracleAddress,
    assetAddress: collateralToken,
    provider: provider as Provider,
  });

  const collatChangeInBase = calculateCollatChange(
    targetHealthFactor,
    healthFactorInfo,
  );

  // Generate transaction data
  if (collatChangeInBase.isZero()) {
    throw new Error("Health factor is already at target");
  }

  const addingCollateral = collatChangeInBase.gt(0);
  const collatChangeAmount = new BN(collatChangeInBase)
    .shiftedBy(collatTokenDecimals)
    .div(assetPrice)
    // since we are driving off of > 0 in defining `addingCollateral` --> we can use absolute value from here on out
    .abs()
    .toFixed(0);

  return {
    addingCollateral,
    collatChangeAmount,
  };
};

// some simple math yields the following:
// (targetHF * totalDebtETH / currentLiquidationThreshold) - totalCollateralETH
function calculateCollatChange(
  targetHF: number,
  healthFactorInfo: HealthFactorInfo,
) {
  // Convert health factors to BigNumber for precise calculations
  const targetHFBN = new BN(targetHF);

  const b = new BN(targetHFBN.toString())
    .multipliedBy(healthFactorInfo.totalDebtETH.toString())
    .div(new BN(healthFactorInfo.currentLiquidationThreshold).shiftedBy(-4));

  return b.minus(new BN(healthFactorInfo.totalCollateralETH.toString()));
}
