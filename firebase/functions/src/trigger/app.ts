import * as logger from "firebase-functions/logger";
import express, { Request, Response } from "express";
import { PubSub } from "@google-cloud/pubsub";
import cors from "cors";
import "dotenv/config";
import { hyperNativeTopicName } from "../constants";
import crypto from "crypto";
import { TriggerToSub } from "../types";

const app = express();

const pubSubClient = new PubSub();

app.use(cors({ origin: true }));
app.use(express.json());

const PUBLIC_KEY =
  "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBgZAJk+OuOzp3sO6B+44gqLDzz/X1KloIQYkqefTYMv+URMIvN97gsoLYrZ9K08uQR0XHLXbB0RCTAt6BNFhzQ==";

// Function to verify the digital signature with the provided public key
const verifyWithPublicKey = (data: string, digitalSignature: string) => {
  const publicKeyPEM = `-----BEGIN PUBLIC KEY-----\n${PUBLIC_KEY}\n-----END PUBLIC KEY-----`;

  const verify = crypto.createVerify("SHA256");
  verify.update(data);

  return verify.verify(publicKeyPEM, Buffer.from(digitalSignature, "base64"));
};

app.post("/:triggerId", async (req: Request, res: Response) => {
  // TODO: verify hypernative signature
  const { triggerId } = req.params;
  logger.info("Triggered", { triggerId, body: req.body });
  const digitalSignature = req.body.digitalSignature;
  const data = req.body.data;
  const isValid = verifyWithPublicKey(data, digitalSignature);
  if (!isValid) {
    res.status(401).send("Unauthorized");
    return;
  }
  let timestamp;
  try {
    timestamp = new Date(JSON.parse(data).riskInsight.timestamp).toISOString();
  } catch (e) {
    logger.error("Error parsing timestamp", { error: e });
    res.status(200).send("Bad Request"); // 200 so it doesnt repeatedly retry
    return;
  }
  const apiKey = req.headers["x-api-key"];
  if (!apiKey || typeof apiKey !== "string") {
    logger.error("Invalid api key", { apiKey });
    res.status(200).send("Unauthorized"); // 200 so it doesnt repeatedly retry
    return;
  }
  const payload: TriggerToSub = {
    triggerId,
    timestamp,
    apiKey,
  };
  await pubSubClient
    .topic(hyperNativeTopicName)
    .publishMessage({ data: Buffer.from(JSON.stringify(payload)) });
  res.status(200).send("OK");
});

export default app;
