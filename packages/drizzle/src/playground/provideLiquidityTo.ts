import { getPlaygroundConfig } from "./utils";
import { tokenInterface } from "@fountain/protocol-sdk/src/constants";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { AbiCoder } from "ethers";
import { Provider, parseUnits } from "ethers";

const abiCoder = new AbiCoder();

export const provideLiquidityTo = async ({
  chainId,
  token0Addy,
  token1Addy,
  liquidityReceiver,
  mode = "uniswap",
  providerOverride,
}: {
  token0Addy: Address;
  token1Addy: Address;
  chainId: ChainId;
  liquidityReceiver: Address;
  mode?: "sushiswap" | "uniswap";
  providerOverride?: Provider;
}) => {
  const {
    token0,
    token1,
    uniswapV2Router,
    ownerWallet,
    uniswapV2Pair,
    uniswapV2RouterAddress,
  } = await getPlaygroundConfig({
    token0Addy,
    token1Addy,
    chainId,
    mode,
    providerOverride,
  });

  const lpProvisionGood = parseUnits("100", await token0.decimals());
  const lpProvisionEvil = parseUnits("100", await token1.decimals());

  await (
    await token0.connect(ownerWallet).mint(ownerWallet.address, lpProvisionGood)
  ).wait(1);

  await (
    await token1.connect(ownerWallet).mint(ownerWallet.address, lpProvisionEvil)
  ).wait(1);

  const nonce = await ownerWallet.getNonce();

  const approveTx1 = await ownerWallet.sendTransaction({
    to: token0,
    value: "0x00",
    data: tokenInterface.encodeFunctionData("approve", [
      uniswapV2RouterAddress,
      lpProvisionGood,
    ]),
    nonce: nonce,
  });

  const approveTx2 = await ownerWallet.sendTransaction({
    to: token1,
    value: "0x00",
    data: tokenInterface.encodeFunctionData("approve", [
      uniswapV2RouterAddress,
      lpProvisionEvil,
    ]),
    nonce: nonce + 1,
  });

  const receiptApprove1 = await approveTx1.wait();
  LOG.info("Approve Transaction 1 mined", receiptApprove1!.hash);

  const receiptApprove2 = await approveTx2.wait();
  LOG.info("Approve Transaction 2 mined", receiptApprove2!.hash);

  const addLiquidity = await uniswapV2Router.addLiquidity(
    token0,
    token1,
    lpProvisionGood,
    lpProvisionEvil,
    0,
    0,
    ownerWallet.address,
    new Date().getTime() + 1000,
    {
      nonce: nonce + 2,
    },
  );

  const receiptAddLiquidity = await addLiquidity.wait();
  LOG.info("Add Liquidity Transaction mined", receiptAddLiquidity!.hash);

  const ownerLPBefore = {
    to: uniswapV2Pair.target,
    value: "0",
    data: token0.interface.encodeFunctionData("balanceOf", [
      ownerWallet.address,
    ]),
  };

  const encodedLiquidityBefore = await ownerWallet.call(ownerLPBefore);
  const ownerLiquidityBefore = abiCoder.decode(
    ["uint256"],
    encodedLiquidityBefore,
  )[0];

  const transferLpTx = {
    to: uniswapV2Pair.target,
    value: "0",
    data: token0.interface.encodeFunctionData("transfer", [
      liquidityReceiver?.toString(),
      ownerLiquidityBefore,
    ]),
    nonce: nonce + 3,
  };

  const transferLpReceipt = await ownerWallet.sendTransaction(transferLpTx);
  await transferLpReceipt.wait();
  LOG.info(`Transfer LP Transaction mined ${transferLpReceipt!.hash}`);
};
