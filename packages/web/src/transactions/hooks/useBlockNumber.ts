import { TransactionViewQuery } from "../views/TransactionView";
import { getProviderOrThrow } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useQuery } from "@tanstack/react-query";
import { Provider } from "ethers";

/**
 * If the transaction is pending, fetches the current block number.
 * If the transaction is executed, fetches the block number of the transaction
 * execution.
 */
export const useBlockNumber = ({
  tx,
  enabled = true,
}: {
  tx: TransactionViewQuery;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: [tx],
    queryFn: async () => {
      const provider = getProviderOrThrow(
        ChainId.ofStringOrThrow(tx.safe.chainId),
      );

      const executedAt = tx.executionDetails?.executedAt;

      if (executedAt === undefined) {
        // Transaction was not executed, so return
        // the current block number.
        return provider.getBlockNumber();
      }

      const executionDate = new Date(executedAt);
      const blockNumber = await getLatestBlockBeforeDate(
        provider,
        executionDate,
      );

      if (blockNumber === -1) {
        throw new Error(
          `No block found before the execution date: ${executionDate}`,
        );
      }

      return blockNumber;
    },
    enabled,
  });

// Finds the latest block number before a given date using binary search.
const getLatestBlockBeforeDate = async (provider: Provider, date: Date) => {
  let low = 0;
  let high = await provider.getBlockNumber();

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const block = await provider.getBlock(mid);

    if (block === null) {
      throw new Error(`Block number: ${mid} not found`);
    }

    const unixTime = date.getTime() / 1000;
    if (block.timestamp >= unixTime) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }

  return low - 1;
};
