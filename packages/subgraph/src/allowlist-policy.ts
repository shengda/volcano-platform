import { ethereum } from "@graphprotocol/graph-ts";
import { AccessListSet as AccessListSetEvent } from "../generated/AllowlistPolicy/AllowlistPolicy";
import { AccessListSet } from "../generated/schema";

export function handleAccessListSet(event: AccessListSetEvent): void {
  let entity = new AccessListSet(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.groupId = event.params.groupId;
  entity.target = event.params.target;
  entity.accesslistHash = event.params.accesslistHash;

  entity.functionAccesses = ethereum.encode(event.params.functionAccesses);

  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}
