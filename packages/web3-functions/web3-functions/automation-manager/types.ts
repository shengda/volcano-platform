import { z } from "zod";

export type GelatoSecrets = {
  get(key: string): Promise<string | undefined>;
};

export const RegisterGelatoCheckResultArgsSchema = z.object({
  taskId: z.string(),
  chainId: z.number(),
  canExec: z.boolean(),
  execData: z.any().optional(),
  automationManagerAddress: z.string().optional(),
  safeAddress: z.string().optional(),
  errorMessage: z.string().optional(),
});

export type RegisterGelatoCheckResultArgs = z.infer<
  typeof RegisterGelatoCheckResultArgsSchema
>;
