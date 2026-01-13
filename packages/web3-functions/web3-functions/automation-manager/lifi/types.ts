import { z } from "zod";
import { addressLikeString, ConditionSchema } from "../resolvers/types";

export const PRIORITY_FASTEST = "FASTEST";
export const PRIORITY_CHEAPEST = "CHEAPEST";

export type LiFiPriority = typeof PRIORITY_FASTEST | typeof PRIORITY_CHEAPEST;

export const LifiRequestSchema = z.object({
  fromChain: z.string(),
  toChain: z.string(),
  fromToken: z.string(),
  toToken: z.string(),
  fromAmount: z.string(),
  fromAddress: addressLikeString,
  toAddress: addressLikeString,
  slippage: z.number().positive().lte(1), // Percentage in [0, 1] range e.g. 0.01 = 1%
  allowBridges: z.union([z.array(z.string()), z.literal("all")]).default("all"),
  allowExchanges: z
    .union([z.array(z.string()), z.literal("all")])
    .default("all"),
  order: z
    .union([z.literal(PRIORITY_FASTEST), z.literal(PRIORITY_CHEAPEST)])
    .default(PRIORITY_CHEAPEST),
});

export type LifiRequest = z.infer<typeof LifiRequestSchema>;

export const LifiPriceResolverSchema = z.object({
  triggerPrice: z.string(),
  condition: ConditionSchema,
  priceFetchingArgs: LifiRequestSchema,
});

export type LifiPriceResolver = z.infer<typeof LifiPriceResolverSchema>;
