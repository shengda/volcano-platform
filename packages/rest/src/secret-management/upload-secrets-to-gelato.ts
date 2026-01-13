import { REGISTER_GELATO_CHECK_RESULT_ENDPOINT } from "@fountain/drizzle/src/transaction/secrets-management/addSecretsToTaskId";
import {
  SecretsToProvide,
  SecretsToProvideType,
  UploadSecretsToGelatoRequest,
  UploadSecretsToGelatoRequestSchema,
} from "@fountain/drizzle/src/transaction/secrets-management/types";
import { getAutomationStruct, getProvider } from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { AUTOMATION_MANAGER_FUNCTION_HASH } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
// import * as dotenv from "dotenv";
import { Wallet } from "ethers";
import { Request, Response } from "express";
import { IncomingHttpHeaders } from "http";
// import { resolve } from "path";
import { SiweMessage } from "siwe";

const GELATO_DOMAIN = "app.gelato.network";
// dotenv.config({ path: resolve(__dirname, "../../.env") });

/**
 * Although this is an internal only endpoint, it can get triggered by a createdAutomation (alchemy webhsocket)
 * this means we should only upload secrets for known automations
 * however, if we do this, then local development becomes trickier
 * therefore, we want to also allow adding your own secrets
 */
export const onUploadSecretsToGelatoReq = async (
  req: Request,
  res: Response,
) => {
  const {
    taskId,
    chainId,
    automationManagerAddress,
    automationNonce,
    safeAddress,
  } = UploadSecretsToGelatoRequestSchema.parse(req.body);

  const { status, message } = await uploadSecretsToGelato({
    taskId,
    chainId,
    automationManagerAddress,
    automationNonce,
    safeAddress,
    headers: req.headers,
  });

  res.status(status).send(message);
  return;
};

const uploadSecretsToGelato = async ({
  taskId,
  chainId,
  automationManagerAddress,
  automationNonce,
  safeAddress,
  headers,
}: UploadSecretsToGelatoRequest & { headers: IncomingHttpHeaders }) => {
  const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));

  const automation =
    automationNonce !== undefined && !!safeAddress
      ? await getAutomationStruct({
          automationManagerAddress,
          automationNonce: BigInt(automationNonce),
          chainId: castedChainId,
          safeAddress,
        })
      : undefined;

  // if the automation doesn't yet exist, rely on user provided secrets
  // this is because we can't check which automationHash they want to upload it for
  // TODO the automationHash is not the ipfs hash. TODO emit this as part of the automationCreated so we can track this
  const uploadOurSecrets =
    automation?.automationHash === AUTOMATION_MANAGER_FUNCTION_HASH;

  const privateKey = process.env.SECRET_SIGNER_KEY; // TODO pull from secrets
  if (!privateKey) {
    return { status: 500, message: "No secret signer key found" };
  }

  const automationSignerKey = process.env.AUTOMATION_SIGNER_KEY;
  if (!automationSignerKey) {
    return { status: 500, message: "No automation signer key found" };
  }

  const secretsToProvide = uploadOurSecrets
    ? {
        zero_ex_api_key: process.env.ZERO_EX_API_KEY,
        zero_ex_referral_fee: process.env.ZERO_EX_REFERRAL_FEE,
        sentry_dsn: process.env.SENTRY_DSN,
        lifi_api_key: process.env.LIFI_API_KEY,
        automation_signer_key: automationSignerKey,
        register_result_rest_endpoint: `${process.env.REST_CLOUD_RUN_URL}/${REGISTER_GELATO_CHECK_RESULT_ENDPOINT}`,
        cloud_run_api_key: process.env.CLOUD_RUN_API_KEY,
      }
    : {};

  LOG.info(
    `Received request (uploadOurSecrets: ${uploadOurSecrets}) with headers: ${JSON.stringify(
      Object.keys(headers),
    )}`,
  );

  // pull out SecretsToProvide from headers and update the above secretstoprovide, but giving priority to our ones
  Object.entries(headers).forEach(([key, value]) => {
    if (Object.values(SecretsToProvide).includes(key as SecretsToProvideType)) {
      // give priority to our ones
      if (secretsToProvide[key as SecretsToProvideType]) {
        return;
      }
      // let them have their own too (this is especially for uploading from localhost)
      secretsToProvide[key as SecretsToProvideType] = value as string;
    }
  });

  if (Object.keys(secretsToProvide).length === 0) {
    return { status: 400, message: "No secrets to provide" };
  }

  // uppercase all the keys now
  Object.keys(secretsToProvide).forEach((key) => {
    const value = secretsToProvide[key as SecretsToProvideType];
    if (value) {
      secretsToProvide[key.toUpperCase()] = value;
    }
  });

  const provider = getProvider(ChainId.ofIntOrThrow(BigInt(chainId)));
  const signer = new Wallet(privateKey, provider);

  // Construct the SIWE message using the provided information
  const siweMessage = new SiweMessage({
    domain: GELATO_DOMAIN,
    statement: "Gelato Web3Functions",
    uri: `https://${GELATO_DOMAIN}/`,
    address: automationManagerAddress,
    version: "1",
    chainId: Number(chainId),
    expirationTime: new Date(Date.now() + 600_000).toISOString(),
  });

  const message = siweMessage.prepareMessage();
  const signature = await signer.signMessage(message);

  const authToken = Buffer.from(
    JSON.stringify({ message, signature }),
  ).toString("base64");

  const response = await fetch(
    `https://api.gelato.digital/automate/users/users/${automationManagerAddress}/secrets/${chainId}/${taskId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(secretsToProvide),
    },
  );
  if (!response.ok) {
    LOG.error("Bad response from gelato");
    try {
      LOG.info(await response.json());
    } catch (e) {
      //
    }
    return { status: 500, message: "Bad response from gelato" };
  }
  LOG.info(
    `Successfully uploaded ${
      Object.keys(secretsToProvide).length
    } secrets to gelato`,
  );
  try {
    LOG.info(await response.json());
  } catch (e) {
    //
  }

  return { status: 200, message: "Success" };
};
