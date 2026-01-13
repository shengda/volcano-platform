import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { z } from "zod";

export const CheckAlreadyHasSecretsArgsSchema = z.object({
  taskId: TransactionHash.schema,
  chainId: z.number(),
  automationManagerAddress: Address.schema,
});

export type CheckAlreadyHasSecretsArgs = z.infer<
  typeof CheckAlreadyHasSecretsArgsSchema
>;
