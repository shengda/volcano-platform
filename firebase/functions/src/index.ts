import { setGlobalOptions } from "firebase-functions/v2";
import { onRequest } from "firebase-functions/v2/https";
import { onMessagePublished } from "firebase-functions/v2/pubsub";
import {
  executorTxReadyTopicName,
  hyperNativeIntentCompletedTopicName,
  hyperNativeTopicName,
} from "./constants";
import { onIntentReceived } from "./executor/app";
import { onHypernativeReceived, onIntentCompleted } from "./subscriber/app";
import triggerApp from "./trigger/app";
import playgroundTriggerApp from "./trigger/playground";
export { onIntentReceived } from "./executor/app";
export { onHypernativeReceived } from "./subscriber/app";

setGlobalOptions({
  minInstances: 1,
  maxInstances: 10,
  region: "us-east1",
});

// First receive the trigger from hypernative (or anyone who fires our webhooks)
// this also validates the message sender
export const trigger = onRequest(triggerApp);
export const playgroundTrigger = onRequest(playgroundTriggerApp);

// QUEUE here

// fetch the intent and its signatures from the DB
// DB access
export const subscriber = onMessagePublished(
  hyperNativeTopicName,
  onHypernativeReceived,
);

// QUEUE here

// THEN execute the intent
// This has INTENT_ACTION_PRIVATE_KEY access
export const executor = onMessagePublished(
  executorTxReadyTopicName,
  onIntentReceived,
);

// QUEUE here

// Finally, we mark the intent as completed (or failed)
// DB access
export const intentCompleter = onMessagePublished(
  hyperNativeIntentCompletedTopicName,
  onIntentCompleted,
);
