import * as logger from "firebase-functions/logger";
import { Pool } from "pg";
import express, { Request, Response } from "express";
import { PubSub } from "@google-cloud/pubsub";
import cors from "cors";
import "dotenv/config";
import { hyperNativeTopicName } from "../constants";
import { TriggerToSub } from "../types";

const app = express();

const pubSubClient = new PubSub();

app.use(cors({ origin: true }));
app.use(express.json());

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

app.post("/:triggerId", async (req: Request, res: Response) => {
  const { triggerId } = req.params;
  logger.info("Triggered", { triggerId, body: req.body, headers: req.headers });
  const apiKey = req.headers["x-api-key"];
  if (!apiKey || typeof apiKey !== "string") {
    logger.error("Invalid api key");
    console.error("Invalid api key", { apiKey });
    return;
  }
  let client;
  let verify_q;
  try {
    client = await pool.connect();
    verify_q = await client.query(
      `SELECT EXISTS (
        SELECT 1
        FROM safe_intent AS sfi
        INNER JOIN safes AS s ON s.id = sfi.safe_id
        INNER JOIN organizations AS org ON org.id = s.organization_id
        INNER JOIN users_to_organizations AS uto ON uto.organization_id = org.id
        INNER JOIN api_keys AS ak ON ak.user_id = uto.user_id
        WHERE sfi.safe_intent_hash = $1
          AND sfi.status IN ('PROPOSED', 'ACTIVE')
          AND sfi.is_for_playground = TRUE
          AND ak.key = $2
      );`,
      [triggerId, apiKey],
    );
  } catch (e) {
    logger.error("Error connecting to db");
    console.error("Error connecting to db", { e });
    return;
  } finally {
    client?.release(true);
  }
  if (!verify_q.rows[0].exists) {
    logger.warn("No safe intent with appropriate API key found");
    return;
  }

  const payload: TriggerToSub = {
    triggerId,
    timestamp: new Date().toISOString(),
    apiKey,
  };
  logger.info("Publishing message to hypernative topic");
  await pubSubClient
    .topic(hyperNativeTopicName)
    .publishMessage({ data: Buffer.from(JSON.stringify(payload)) });
  res.status(200).send("OK");
});

export default app;
