import { IntentActionComplete as IntentActionCompleteEvent } from "../generated/IntentActionManager/IntentActionManager";
import { IntentActionComplete } from "../generated/schema";

export function handleIntentActionComplete(
  event: IntentActionCompleteEvent,
): void {
  let entity = new IntentActionComplete(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.safe = event.params.safe;
  entity.safeIntentHash = event.params.safeIntentHash;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();
}
