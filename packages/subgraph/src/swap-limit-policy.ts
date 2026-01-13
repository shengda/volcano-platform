import { ethereum } from "@graphprotocol/graph-ts";
import { SwapLimitsSet as SwapLimitsSetEvent } from "../generated/SwapLimitPolicy/SwapLimitPolicy";
import { SwapLimitsSet } from "../generated/schema";

export function handleSwapLimitsSet(event: SwapLimitsSetEvent): void {
  let entity = new SwapLimitsSet(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.groupId = event.params.groupId;
  entity.inputToken = event.params.inputToken;
  entity.limitHash = event.params.limitHash;
  entity.limits = ethereum.encode(event.params.limits);

  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}
