/* eslint-disable no-console */

import hre from "hardhat";
import { getAlchemy, setAlchemy } from "../src/singletons/alchemy";
import { ChainId } from "../src/types/ChainId";

async function main() {
  const chainId = ChainId.ofIntOrThrow(
    BigInt(hre.network.config.chainId ?? -1),
  );
  setAlchemy(chainId, {
    apiKey: "417Bai5xbmYuDAstqQaX9XS6IpMGgVvB",
  });
  const txHash =
    "0xcee18ad95e06bfbd710d149832461b85127cf79fc85867a925ebf7b48b550c8d";
  const alchemyClient = getAlchemy(chainId);

  const transactionResult = await (
    await alchemyClient.transact.getTransaction(txHash)
  )?.wait(1);
  if (!transactionResult) {
    throw new Error("Transaction not found");
  }

  console.log(transactionResult);
  console.log(transactionResult?.gasUsed.toString());
}

main();
