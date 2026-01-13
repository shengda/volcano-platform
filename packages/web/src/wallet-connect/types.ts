import { z } from "zod";

const WalletConnectTxRequestSchema = z.union([
  z.object({
    gas: z.string().optional(),
    value: z.string().optional(),
    operation: z.number().optional(),
    from: z.string(),
    to: z.string(),
    data: z.string(),
  }),
  z.string(),
]);

export type WalletConnectTxRequest = z.infer<
  typeof WalletConnectTxRequestSchema
>;

export const WalletConnectRequestSchema = z.object({
  id: z.number().optional(),
  topic: z.string(),
  params: z.object({
    request: z.object({
      method: z.string().optional(),
      params: z.array(WalletConnectTxRequestSchema),
    }),
  }),
  verifyContext: z.object({
    verified: z.object({
      verifyUrl: z.string().optional(),
      validation: z.string().optional(),
      origin: z.string().optional(),
      isScam: z.boolean().optional(),
    }),
  }),
});

export type WalletConnectRequest = z.infer<typeof WalletConnectRequestSchema>;
