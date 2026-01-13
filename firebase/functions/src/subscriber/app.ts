import { PubSub } from "@google-cloud/pubsub";

import * as logger from "firebase-functions/logger";
import { Pool } from "pg";
import {
  FetchedIntentDbItem,
  FetchedIntentDbItemSchema,
  SubMessageEvent,
  CompletionResultSchema,
  TriggerToSubSchema,
} from "../types";
import { executorTxReadyTopicName } from "../constants";

const VALID_TS_RANGE = 2 * 60 * 1000; // 2 mins

// NOTE to connect to db for this function,
// 1. set the db env vars in the function config (through UI is easiest)
// 2. go to cloudrun for the serverless function, and add the sql connection in edit page
const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT ?? 5432),
});

const pubSubClient = new PubSub();

export const onHypernativeReceived = async (event: SubMessageEvent) => {
  const triggerToSub = TriggerToSubSchema.parse(
    JSON.parse(Buffer.from(event.data.message.data, "base64").toString()),
  );
  if (!triggerToSub) {
    logger.error("Trigger ID is not set");
    console.error("Trigger ID is not set");
    return;
  }

  const triggerId = triggerToSub.triggerId;

  if (["DEF", "multiple"].includes(triggerId)) {
    logger.info("Fake trigger ID, skipping");
    return;
  }

  logger.info("Event", { event, triggerId });
  let client;
  let safe_intent_q;
  // only process the silly triggers on dev
  // DEFINITELY dont want to accidentally run wrong stuff so check if something is explicitly dev rather than prod
  const isDev =
    process.env.DB_HOST ===
    "/cloudsql/dev-fountain-platform:us-east1:fountain-platform";
  const inlineExpression =
    isDev && triggerId === "manual"
      ? ""
      : `sfi.safe_intent_hash = '${triggerId}' AND `;
  logger.info("Inline expression", { inlineExpression });
  try {
    client = await pool.connect();
    safe_intent_q = await client.query(
      `SELECT sig.signature as signature, wallet.address as wallet_address, sfi.*, safe.chain_id
FROM safe_intent AS sfi
INNER JOIN signatures AS sig ON sig.safe_intent_id = sfi.id
INNER JOIN wallets AS wallet ON wallet.id = sig.wallet_id
INNER JOIN safes AS safe ON safe.id = sfi.safe_id
WHERE ${inlineExpression}sfi.status IN ('PROPOSED', 'ACTIVE')
AND EXISTS (
    SELECT 1 
    FROM organizations AS org
    INNER JOIN users_to_organizations AS uto ON uto.organization_id = org.id
    INNER JOIN api_keys AS ak ON ak.user_id = uto.user_id
    WHERE org.id = safe.organization_id AND ak.key = $1
)
    `,
      [triggerToSub.apiKey],
    );
  } catch (e) {
    logger.error("Error connecting to db");
    console.error("Error connecting to db", { e });
    return;
  } finally {
    client?.release(true);
  }
  if (!safe_intent_q.rows.length) {
    logger.warn("No safe intents found");
    return;
  }
  logger.warn("Unfiltered rows are", safe_intent_q.rows);

  const schemaValidatedObjects: FetchedIntentDbItem[] = safe_intent_q.rows.map(
    (row) => FetchedIntentDbItemSchema.parse(row),
  );

  // ensure the timestamp for each of these is accurate
  const tsIsOkObjects = schemaValidatedObjects.filter((obj) => {
    if (obj.is_for_playground) {
      return true;
    }
    return (
      new Date().getTime() - new Date(triggerToSub.timestamp).getTime() <
      VALID_TS_RANGE
    );
  });

  logger.warn("Filtered rows are", tsIsOkObjects);
  await pubSubClient.topic(executorTxReadyTopicName).publishMessage({
    data: Buffer.from(JSON.stringify(tsIsOkObjects)),
  });
  logger.info("Published to on to executor");
};

export const onIntentCompleted = async (event: SubMessageEvent) => {
  const completionResult = Buffer.from(
    event.data.message.data,
    "base64",
  ).toString();
  if (!completionResult) {
    logger.error("Completion result is not set");
    return;
  }
  logger.info("Completion result", { completionResult });
  const completionResultObj = CompletionResultSchema.parse(
    JSON.parse(completionResult),
  );
  if (!completionResultObj.success) {
    logger.error("Intent completion failed");
    console.error("Intent completion failed", { completionResultObj });
    return;
  }
  // update the intent status in db to COMPLETE
  let client;
  try {
    client = await pool.connect();

    const statement = `UPDATE safe_intent SET status = 'COMPLETE' WHERE id = '${completionResultObj.id}'`;
    await client.query(statement);
    logger.info("Updated intent status to complete", { completionResultObj });
  } catch (e) {
    console.error("Error connecting to db");
    throw e;
  } finally {
    client?.release(true);
  }
};
