import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { z } from "zod";

export const UploadSecretsToGelatoRequestSchema = z.object({
  taskId: TransactionHash.schema,
  chainId: z.number(),
  automationManagerAddress: Address.schema,
  automationNonce: z.number().optional(),
  safeAddress: Address.schema.optional(),
});

export type UploadSecretsToGelatoRequest = z.infer<
  typeof UploadSecretsToGelatoRequestSchema
>;

export type SecretsToProvideType =
  | "zero_ex_api_key"
  | "zero_ex_referral_fee"
  | "sentry_dsn"
  | "lifi_api_key"
  | "automation_signer_key"
  | "register_result_rest_endpoint"
  | "cloud_run_api_key";

export const SecretsToProvide: SecretsToProvideType[] = [
  "zero_ex_api_key",
  "zero_ex_referral_fee",
  "sentry_dsn",
  "lifi_api_key",
  "automation_signer_key",
  "register_result_rest_endpoint",
  "cloud_run_api_key",
];
