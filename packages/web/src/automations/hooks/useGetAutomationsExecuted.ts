import { ChainIdAndSafeAddresses } from "./useGetAutomations";
import { getAutomationExecutedLogsBulk } from "@fountain/protocol-sdk";
import { useQuery } from "@tanstack/react-query";

export function useGetExecutedAutomationsBulk(
  chainIdsAndSafeAddresses: ChainIdAndSafeAddresses[] | undefined,
) {
  return useQuery({
    queryKey: [`${JSON.stringify(chainIdsAndSafeAddresses)}-executed`],
    queryFn: async () => {
      if (!chainIdsAndSafeAddresses) {
        return [];
      }
      return (
        await Promise.all(
          chainIdsAndSafeAddresses.map(async (input) => {
            try {
              return await getAutomationExecutedLogsBulk({
                chainId: Number(input.chainId),
                safeAddresses: input.safeAddresses,
              });
            } catch (e) {
              console.error(e);
              return [];
            }
          }),
        )
      )
        .flat()
        .sort((a, b) => +b.blockNumber.toString() - +a.blockNumber.toString());
    },
  });
}
