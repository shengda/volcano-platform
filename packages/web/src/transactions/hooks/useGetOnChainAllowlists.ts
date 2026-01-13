import { getAllAllowlistPolicies } from "@fountain/protocol-sdk/src/indexing/policies/getAllowlistPolicies.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useQuery } from "@tanstack/react-query";

export const useGetOnChainAllowlists = ({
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
      return await getAllAllowlistPolicies(groupId, chainId, toBlock);
    },
  });
