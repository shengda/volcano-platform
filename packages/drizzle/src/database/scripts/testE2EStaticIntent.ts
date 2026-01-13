import { drizzle } from "..";
import { safeIntents, safes, signatures, wallets } from "../schema";
import { getContractAddress, getRPCUrl } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { eq } from "drizzle-orm";
import { AbiCoder, ethers, id, JsonRpcProvider } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const buildSignatureBytes = (signatures: any[]): string => {
  signatures.sort((left, right) =>
    left.signer.toLowerCase().localeCompare(right.signer.toLowerCase()),
  );
  let signatureBytes = "0x";
  for (const sig of signatures) {
    signatureBytes += sig.data.slice(2);
  }
  return signatureBytes;
};

const _fetchE2eStatic = async (intentId) => {
  const safeIntentQ = await drizzle()
    .select({
      signature: signatures.signature,
      walletAddress: wallets.address,
      safeIntentJson: safeIntents.safeIntentJson,
      id: safeIntents.id,
      chainId: safes.chainId,
    })
    .from(safeIntents)
    .leftJoin(signatures, eq(signatures.safeIntentId, safeIntents.id))
    .leftJoin(wallets, eq(wallets.id, signatures.walletId))
    .leftJoin(safes, eq(safes.id, safeIntents.safeId))
    .where(eq(safeIntents.id, intentId))
    .execute();
  if (!safeIntentQ?.length) {
    throw new Error("No safe intent found");
  }

  const safeIntent = safeIntentQ[0];
  if (!safeIntent) {
    throw new Error("No safe intent found");
  }

  // eslint-disable-next-line no-console
  console.log("safeIntent", safeIntent);

  const intentActionManagerInterface = new ethers.Interface([
    {
      inputs: [
        {
          internalType: "tuple",
          name: "safeIntent",
          components: [
            { internalType: "address", name: "to", type: "address" },
            { internalType: "uint256", name: "value", type: "uint256" },
            { internalType: "bytes", name: "data", type: "bytes" },
            { internalType: "uint8", name: "operation", type: "uint8" },
            { internalType: "address", name: "safe", type: "address" },
            { internalType: "bytes32", name: "nonce", type: "bytes32" },
            { internalType: "uint256", name: "deadline", type: "uint256" },
            { internalType: "uint16", name: "maxExecutions", type: "uint16" },
          ],
          type: "tuple",
        },
        { internalType: "bytes", name: "ownerSignatures", type: "bytes" },
      ],
      name: "trigger",
      stateMutability: "nonpayable",
      type: "function",
    },
  ]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parsedIntent = JSON.parse(safeIntent.safeIntentJson as any);
  // eslint-disable-next-line no-console
  console.log("parsedIntent", parsedIntent);
  const signaturesBytes = buildSignatureBytes(
    safeIntentQ.map((obj) => ({
      data: obj.signature,
      signer: obj.walletAddress,
    })),
  );

  const preparedData = intentActionManagerInterface.encodeFunctionData(
    "trigger",
    [parsedIntent, signaturesBytes],
  );
  // eslint-disable-next-line no-console
  console.log("preparedData", preparedData);

  if (!process.env.INTENT_ACTION_PK) {
    throw new Error("INTENT_ACTION_PK is not set");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chainId = ChainId.ofStringOrThrow(safeIntent.chainId as any);

  const rpcUrl = getRPCUrl(chainId);
  if (!rpcUrl) {
    throw new Error("RPC URL is not set");
  }

  const owner = new ethers.Wallet(
    process.env.INTENT_ACTION_PK!,
    new JsonRpcProvider(rpcUrl),
  );

  const tx = await owner.sendTransaction({
    to: getContractAddress(chainId, "intentActionManager"),
    value: "0",
    data: preparedData,
  });
  // validate that the tx didn't revert
  const receipt = await tx.wait();
  // eslint-disable-next-line no-console
  console.log("receipt", receipt);
  const logWithTaskId = id("CalculatedSellAmount(bytes32,uint256,address)");
  const log = receipt?.logs.find((log) => log.topics[0] === logWithTaskId);
  if (!log) {
    // eslint-disable-next-line no-console
    console.error("No log found", { logs: receipt?.logs });
  } else {
    const taskId = abiCoder.decode(["bytes32"], log.topics[1]!)[0];
    // eslint-disable-next-line no-console
    console.log(`Created taskId ${taskId}`);
  }
  await drizzle()
    .update(safeIntents)
    .set({ status: "COMPLETE" })
    .where(eq(safeIntents.id, intentId))
    .execute();
};

_fetchE2eStatic("sin_1JA3W9DZWFTN7N3R");
