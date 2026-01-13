import { getAllSwapLimits } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useQuery } from "@tanstack/react-query";

export const useGetOnChainSwapLimits = ({
  groupId,
  chainId,
  toBlock,
}: {
  groupId: string;
  chainId: ChainId;
  toBlock: number;
}) =>
  useQuery({
    queryKey: [groupId, chainId, toBlock],
    queryFn: async () => {
      return await getAllSwapLimits(groupId, chainId, toBlock);
    },
  });
