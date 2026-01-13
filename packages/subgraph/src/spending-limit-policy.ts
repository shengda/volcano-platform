import { ethereum } from "@graphprotocol/graph-ts";
import {
  DestinationAdded as DestinationAddedEvent,
  DestinationRemoved as DestinationRemovedEvent,
  SpendingLimitsSet as SpendingLimitsSetEvent,
} from "../generated/SpendingLimitPolicy/SpendingLimitPolicy";
import {
  DestinationAdded,
  DestinationRemoved,
  SpendingLimitsSet,
} from "../generated/schema";

export function handleDestinationAdded(event: DestinationAddedEvent): void {
  let entity = new DestinationAdded(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.groupId = event.params.groupId;
  entity.token = event.params.token;
  entity.destination = event.params.destination;

  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}

export function handleDestinationRemoved(event: DestinationRemovedEvent): void {
  let entity = new DestinationRemoved(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.groupId = event.params.groupId;
  entity.token = event.params.token;
  entity.destination = event.params.destination;

  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}

export function handleSpendingLimitsSet(event: SpendingLimitsSetEvent): void {
  let entity = new SpendingLimitsSet(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.groupId = event.params.groupId;
  entity.token = event.params.token;
  entity.limitHash = event.params.limitHash;
  entity.limits = ethereum.encode(event.params.limits);

  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;

  entity.save();
}
