export const hyperNativeSchemaName = "HYPERNATIVE_TRIGGER_SCHEMA";
export const hyperNativeTopicName = "HYPERNATIVE_TRIGGER_TOPIC";
export const hyperNativeIntentCompletedTopicName =
  "HYPERNATIVE_INTENT_COMPLETED_TOPIC";

export const executorTxReadyTopicName = "EXECUTOR_TX_READY_TOPIC";

export const chainIdToIntentActionManagerAddress: Record<string, string> = {
  ["8453"]: "0x8B23ABc05B791122a8a052eb670572ECCdFAdfce",
  ["11155111"]: "0x844cc9226bc853262B305b29f8c2788BbcAFb2bB",
  ["1"]: "0x384aB1800db5Dd41bC7caff57B2566461bE72969",
  ["42161"]: "0xdfDe05faF1E153593b5D3f6fe7dBa0f4056d8f25",
};
export const chainIdToRpcUrl: Record<string, string> = {
  ["8453"]: process.env.BASE_RPC ?? "",
  ["11155111"]: process.env.SEPOLIA_RPC ?? "",
  ["1"]: process.env.MAINNET_RPC ?? "",
  ["42161"]: process.env.ARBITRUM_RPC ?? "",
};
