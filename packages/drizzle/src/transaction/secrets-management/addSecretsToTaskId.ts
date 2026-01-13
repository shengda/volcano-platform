import { UploadSecretsToGelatoRequest } from "./types";
import { getContractAddress } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const UPLOAD_SECRETS_TO_GELATO_ENDPOINT = "upload-secrets-to-gelato";
export const REGISTER_GELATO_CHECK_RESULT_ENDPOINT =
  "register-gelato-check-result";

export const addSecretsToTaskId = async ({
  chainId,
  taskId,
  automationNonce,
  safeAddress,
  includeBESecrets = false,
}: {
  chainId: ChainId;
  taskId: TransactionHash;
  automationNonce?: number; // if this is null, you should provide your own secrets
  safeAddress?: Address; // if this is null, you should provide your own secrets
  includeBESecrets?: boolean;
}) => {
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );

  const typedBody: UploadSecretsToGelatoRequest = {
    taskId,
    chainId: Number(chainId),
    automationManagerAddress,
    automationNonce,
    safeAddress,
  };

  // only provide secrets on localhost
  // this is to prevent leaking secrets to the public
  // the actual uploadSEcretsToGelato function 1. has the secrets, 2. only uploads them if automationhash is the currently live one
  const headerSecretsToProvide: Record<string, string> = includeBESecrets
    ? {
        ZERO_EX_API_KEY: process.env.ZERO_EX_API_KEY || "",
        ZERO_EX_REFERRAL_FEE: process.env.ZERO_EX_REFERRAL_FEE || "",
        SENTRY_DSN: process.env.SENTRY_DSN || "",
        LIFI_API_KEY: process.env.LIFI_API_KEY || "",
        AUTOMATION_SIGNER_KEY: process.env.AUTOMATION_SIGNER_KEY || "",
        REGISTER_RESULT_REST_ENDPOINT: `${process.env.REST_CLOUD_RUN_URL}/${REGISTER_GELATO_CHECK_RESULT_ENDPOINT}`,
        CLOUD_RUN_API_KEY: process.env.CLOUD_RUN_API_KEY || "",
      }
    : {};

  if (!process.env.REST_CLOUD_RUN_URL) {
    throw new Error("REST_CLOUD_RUN_URL is not set");
  }

  await fetch(
    `${process.env.REST_CLOUD_RUN_URL}/${UPLOAD_SECRETS_TO_GELATO_ENDPOINT}`,
    {
      method: "POST",
      body: JSON.stringify(typedBody),
      headers: {
        "Content-Type": "application/json",
        ...headerSecretsToProvide,
      },
    },
  );
};
