/* eslint-disable no-console */
import { ethers } from "hardhat";
import {
  createSafeTx,
  getContractAddress,
  NATIVE_CURRENCY_ADDRESS,
  NULL_ADDRESS,
  setAdapter,
  setProvider,
  signSafeTransaction,
} from "../src";
import { Address } from "../src/types/Address";
import { ChainId } from "../src/types/ChainId";
import { deploySafeWithAutomation } from "../test/utils/deploy";
import { parseEther } from "ethers";
import { LifiRequest } from "@fountain/web3-functions/web3-functions/automation-manager/lifi/types";
import { generateLifiTransaction } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/lifi-generator";

async function main() {
  const network = await ethers.provider.getNetwork();
  const chainId = ChainId.ofIntOrThrow(network.chainId);
  const signers = await ethers.getSigners();
  const ownerKeys = signers.slice(0, 3);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const owners = ownerKeys.map((wallet: any) => wallet.address);
  const threshold = 1;
  setProvider(chainId, ethers.provider);
  setAdapter(chainId, ownerKeys[0]);

  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const safeAccount = await deploySafeWithAutomation({
    chainId,
    owners,
    threshold,
    automationManagerAddress,
  });
  const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
  console.log("Automation manager: " + automationManagerAddress);
  console.log("Safe account: " + safeAddress);

  const fundTx = await ownerKeys[0].sendTransaction({
    to: safeAddress,
    value: parseEther("0.003"),
  });
  console.log(`Funded safe account: ${fundTx.hash}`);

  const lifiTxRequest: LifiRequest = {
    fromChain: "8453",
    toChain: "1",
    fromToken: NATIVE_CURRENCY_ADDRESS, // ETH
    toToken: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // USDC
    fromAmount: "1000000000000",
    fromAddress: safeAddress,
    toAddress: owners[0],
    slippage: 0.01,
    allowBridges: "all",
    allowExchanges: "all",
    order: "CHEAPEST",
  };

  const generatedTx = await generateLifiTransaction(
    JSON.stringify(lifiTxRequest),
  );
  console.log(generatedTx);

  const nonce = BigInt(await safeAccount.getNonce());

  const tx = await createSafeTx(chainId, safeAddress, {
    to: generatedTx.to,
    value: generatedTx.value,
    data: generatedTx.data,
    operation: generatedTx.operation,
    safeTxGas: "0",
    baseGas: "0",
    gasPrice: "0",
    gasToken: NULL_ADDRESS,
    refundReceiver: NULL_ADDRESS,
    nonce: Number(nonce),
  });

  const signedTx = await signSafeTransaction({
    chainId,
    safeAddress,
    tx: tx.safeTx,
    ethers,
    signers: [ownerKeys[0]],
  });
  const executedTx = await safeAccount.executeTransaction(signedTx, {
    gasLimit: 10000000,
  });
  console.log(`Swapped: ${executedTx.hash}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
