import z from "zod";
import {
  ARBITRUM_CHAIN_ID,
  AVALANCHE_CHAIN_ID,
  BASE_CHAIN_ID,
  BSC_CHAIN_ID,
  CELO_CHAIN_ID,
  ConditionSchema,
  FANTOM_CHAIN_ID,
  MAINNET_CHAIN_ID,
  OPTIMISM_CHAIN_ID,
  POLYGON_CHAIN_ID,
  SEPOLIA_CHAIN_ID,
} from "../resolvers/types";

export const ZeroExSupportedNetworksSchema = z.union([
  z.literal(MAINNET_CHAIN_ID),
  z.literal(SEPOLIA_CHAIN_ID),
  z.literal(POLYGON_CHAIN_ID),
  z.literal(BSC_CHAIN_ID),
  z.literal(OPTIMISM_CHAIN_ID),
  z.literal(FANTOM_CHAIN_ID),
  z.literal(CELO_CHAIN_ID),
  z.literal(AVALANCHE_CHAIN_ID),
  z.literal(ARBITRUM_CHAIN_ID),
  z.literal(BASE_CHAIN_ID),
]);
export type ZeroExSupportedNetworks = z.infer<
  typeof ZeroExSupportedNetworksSchema
>;

const UnvalidatedZeroExApiArgsSchema = z.object({
  sellToken: z.string(),
  buyToken: z.string(),
  sellAmount: z.string().optional(),
  buyAmount: z.string().optional(),
  slippagePercentage: z.string().optional(),
  gasPrice: z.string().optional(),
  takerAddress: z.string().optional(),
  excludedSources: z.string().optional(),
  includedSources: z.string().optional(),
  skipValidation: z.boolean().optional(),
  priceImpactProtectionPercentage: z.string().optional(),
  // NOTE: THESE ARE SET BY US VIA TS FUNCTION, NOT PASSED IN BY USER
  // feeRecipient: z.string().optional(),
  // buyTokenPercentageFee: z.number().positive().lte(1).optional(),
  // feeRecipientTradeSurplus: z.string().optional(),
});

export const ZeroExApiArgsSchema = UnvalidatedZeroExApiArgsSchema.refine(
  (data) =>
    (!!data.sellAmount || !!data.buyAmount) &&
    !(data.sellAmount !== undefined && data.buyAmount !== undefined),
  "Must specify either sellAmount or buyAmount, but not both",
);

export const UnvalidatedZeroExApiArgsWrapperSchema = z.object({
  chainId: ZeroExSupportedNetworksSchema,
  apiParams: UnvalidatedZeroExApiArgsSchema,
});

export type UnvalidatedZeroExApiArgsWrapper = z.infer<
  typeof UnvalidatedZeroExApiArgsWrapperSchema
>;

export const ZeroExApiArgsWrapperSchema = z.object({
  chainId: ZeroExSupportedNetworksSchema,
  // 0x API /swap/v1/price args https://0x.org/docs/0x-swap-api/api-references/get-swap-v1-price
  apiParams: ZeroExApiArgsSchema,
});

export const ZeroExPercentageSchema = z.object({
  chainId: ZeroExSupportedNetworksSchema,
  sellPercentage: z.number().positive().lte(100),
  apiParams: UnvalidatedZeroExApiArgsSchema,
});

export type ZeroExApiWrapperArgs = z.infer<typeof ZeroExApiArgsWrapperSchema>;
export type ZeroExPercentageArgs = z.infer<typeof ZeroExPercentageSchema>;

export const ZeroExPriceResolverArgsSchema = z.object({
  // price is quoted in sellToken if buyAmount is provided, and vice versa
  triggerPrice: z.string(),
  condition: ConditionSchema,
  outputDecimals: z.number(),
  apiWrapperParams: ZeroExApiArgsWrapperSchema,
});

export type ZeroExPriceResolverArgs = z.infer<
  typeof ZeroExPriceResolverArgsSchema
>;
