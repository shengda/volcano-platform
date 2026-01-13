import { z } from "zod";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";
import { getProviderOrThrow } from "../singletons";
import { GNOSIS_SAFE_INTERFACE } from "../constants";
import { TransactionHash } from "../types/TransactionHash";

export type ExecutionDetails = Readonly<{
  isSuccessful: boolean;
  transactionHash: string;
  executedAt: Date;
}>;

export async function getExecutedSafeTransactions(
  chainId: ChainId,
  safeAddress: Address,
): Promise<ReadonlyMap<TransactionHash, ExecutionDetails>> {
  const provider = getProviderOrThrow(chainId);

  const entries = await Promise.all(
    [
      GNOSIS_SAFE_INTERFACE.getEvent("ExecutionSuccess"),
      GNOSIS_SAFE_INTERFACE.getEvent("ExecutionFailure"),
    ].map(async (fragment) => {
      const logs = await provider.getLogs({
        address: safeAddress,
        topics: [fragment.topicHash],
        fromBlock: 0,
      });

      return Promise.all(
        logs.map(async (log) => {
          const parsed = await parseExecutionLog({
            data: log.data,
            topics: [...log.topics],
          });

          const block = await provider.getBlock(log.blockNumber);
          if (block === null) {
            throw new Error(`Could not fetch block: ${log.blockNumber}`);
          }

          return [
            parsed.txHash, // this is the safe tx hash
            {
              isSuccessful: fragment.name === "ExecutionSuccess",
              transactionHash: log.transactionHash,
              executedAt: new Date(block.timestamp * 1_000),
            },
          ] as const;
        }),
      );
    }),
  ).then((xs) => xs.flat());

  return new Map(entries);
}

type ExecutionLog = Readonly<{
  txHash: TransactionHash;
  payment: bigint;
}>;
const ExecutionLog = {
  schema: z
    .object({
      args: z.tuple([TransactionHash.schema, z.bigint()]),
    })
    .transform<ExecutionLog>(({ args: [txHash, payment] }) => ({
      txHash,
      payment,
    })),
} as const;

function parseExecutionLog(
  log: Readonly<{ data: string; topics: readonly string[] }>,
): Promise<ExecutionLog> {
  const raw = GNOSIS_SAFE_INTERFACE.parseLog({
    data: log.data,
    topics: [...log.topics],
  });

  return ExecutionLog.schema.parseAsync(raw);
}
