import { PubSub } from "@google-cloud/pubsub";
import { AbiCoder, ethers, id, JsonRpcProvider } from "ethers";
import { logger } from "firebase-functions/v2";
import {
  chainIdToIntentActionManagerAddress,
  chainIdToRpcUrl,
  hyperNativeIntentCompletedTopicName,
} from "../constants";
import {
  CompletionResultSchema,
  FetchedIntentDbItem,
  FetchedIntentDbItemSchema,
  SafeSignature,
  SubMessageEvent,
} from "../types";
import { buildSignatureBytes } from "../utils";

const pubSubClient = new PubSub();

const abiCoder = AbiCoder.defaultAbiCoder();
export const onIntentReceived = async (event: SubMessageEvent) => {
  const data = Buffer.from(event.data.message.data, "base64").toString();

  const jsonedDataArr: FetchedIntentDbItem[] = JSON.parse(data).map(
    (obj: object) => FetchedIntentDbItemSchema.parse(obj),
  );
  if (!jsonedDataArr.length) {
    logger.error("No safe intents found");
    console.error("No safe intents found");
    return;
  }

  const signatures = buildSignatureBytes(
    jsonedDataArr.map(
      (obj): SafeSignature => ({
        data: obj.signature,
        signer: obj.wallet_address,
      }),
    ),
  );

  const jsonedData = jsonedDataArr[0];

  const safeIntent = JSON.parse(jsonedData.safe_intent_json);

  // i have no idea why its still a string after a parse, probably im missing something simple
  const safeIntentObj =
    typeof safeIntent === "string" ? JSON.parse(safeIntent) : safeIntent;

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

  const preparedData = intentActionManagerInterface.encodeFunctionData(
    "trigger",
    [safeIntentObj, signatures],
  );
  logger.info("preparedData", preparedData);
  logger.info("chainId", jsonedData.chain_id);

  if (!process.env.INTENT_ACTION_PK) {
    throw new Error("INTENT_ACTION_PK is not set");
  }

  const rpcUrl = chainIdToRpcUrl[jsonedData.chain_id];
  if (!rpcUrl) {
    throw new Error("RPC URL is not set");
  }
  logger.info("RPC URL", rpcUrl);

  let receipt: ethers.TransactionReceipt | null = null;
  try {
    const owner = new ethers.Wallet(
      process.env.INTENT_ACTION_PK,
      new JsonRpcProvider(rpcUrl),
    );
    console.log("to value data", {
      to: chainIdToIntentActionManagerAddress[jsonedData.chain_id],
      value: "0",
      data: preparedData,
    });
    let tx: ethers.TransactionResponse;
    try {
      tx = await owner.sendTransaction({
        to: chainIdToIntentActionManagerAddress[jsonedData.chain_id],
        value: "0",
        data: preparedData,
      });
    } catch (e) {
      // @ts-expect-error shut up
      logger.error(`Error sending transaction, ${e?.transactionHash}`);
      // @ts-expect-error shut up
      console.error(`Error sending transaction, ${e?.transactionHash}`);
      throw e;
    }
    // validate that the tx didn't revert
    receipt = await tx.wait();
    logger.info("receipt", receipt);
    // TODO: handle this based on which delivery attempt it is
    if (receipt?.status !== 1) {
      throw new Error("Transaction reverted");
    }

    const logWithTaskId = id("CalculatedSellAmount(bytes32,uint256,address)");
    const log = receipt?.logs.find((log) => log.topics[0] === logWithTaskId);
    if (!log) {
      logger.error("No log found");
      console.error("No log found", { logs: receipt.logs });
    } else {
      const taskId = abiCoder.decode(["bytes32"], log.topics[1])[0];
      logger.info(`Created taskId for ${jsonedData.id} = ${taskId}`);
    }
  } catch (e) {
    logger.error("Error sending transaction");
    // TODO remove this so we can retry (or at least figure out how to retry reverted transactions)
    console.error("Error sending transaction", JSON.stringify(e));
  }

  const schemaValidatedObjects = CompletionResultSchema.parse({
    success: true,
    id: jsonedData.id,
  });

  await pubSubClient.topic(hyperNativeIntentCompletedTopicName).publishMessage({
    data: Buffer.from(JSON.stringify(schemaValidatedObjects)),
  });
  logger.info("Published to on to executor");
};
