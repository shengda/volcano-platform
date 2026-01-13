import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { z } from "zod";

export const ApiOwnerTransferSchema = z.object({
  recipient: Address.schema,
  token: Address.schema,
  amount: z.string(),
});

export type ApiOwnerTransfer = z.infer<typeof ApiOwnerTransferSchema>;

export const ApiOwnerTransferRequestSchema = z.object({
  transfers: z.array(ApiOwnerTransferSchema),
  safeAddress: Address.schema,
  chainId: z.number(),
  apiKey: z.string(),
});

export type ApiOwnerTransferRequest = z.infer<
  typeof ApiOwnerTransferRequestSchema
>;
