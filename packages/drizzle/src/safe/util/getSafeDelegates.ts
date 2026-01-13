import { getAllDelegatesBulk } from "@fountain/protocol-sdk/src/indexing/delegates/getDelegatesBulk";
import { getSafeGroupIds } from "@fountain/protocol-sdk/src/indexing/groups/getSafeGroupIds";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const getSafeDelegates = async (
  chainId: ChainId,
  safeAddress: Address,
): Promise<ReadonlyArray<Address>> => {
  const groupIds = await getSafeGroupIds(safeAddress, chainId);
  const delegates = await getAllDelegatesBulk(groupIds, chainId);

  return [...delegates.values()].flat();
};
