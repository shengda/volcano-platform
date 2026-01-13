import z from "zod";

// Mapped to enum Condition in automations/BalanceTriggerResolver.sol
export const LESS_THAN = 0;
export const LESS_THAN_OR_EQUAL = 1;
export const GREATER_THAN = 2;
export const GREATER_THAN_OR_EQUAL = 3;

export type Address = `0x${string}`;
export const addressLikeString = z
  .string()
  .regex(/^0x/, {
    message: "String must start with '0x'",
  })
  .transform((value) => value as Address);

export const ConditionSchema = z.union([
  z.literal(LESS_THAN),
  z.literal(LESS_THAN_OR_EQUAL),
  z.literal(GREATER_THAN),
  z.literal(GREATER_THAN_OR_EQUAL),
]);

export type Condition = z.infer<typeof ConditionSchema>;

export const RESOLVER_NODE_ALWAYS_TRUE = "true";
export const RESOLVER_NODE_ONCHAIN_TAG = "onchain_resolver_node";
export const RESOLVER_NODE_LIFI_PRICE_TAG = "lifi_price_resolver_node";
export const RESOLVER_NODE_OPERATOR_TAG = "operator_resolver_node";
export const RESOLVER_NODE_ZERO_EX_PRICE_TAG = "zero_ex_price_resolver_node";
export const RESOLVER_NODE_RECEIVED_RECENTLY_TAG =
  "received_recently_resolver_node";
export const RESOLVER_NODE_HEALTH_FACTOR_TAG = "health_factor_resolver_node";

export const AND = 0;
export const OR = 1;
export const OPERAND = 2;

export const LogicTypeSchema = z.union([
  z.literal(AND),
  z.literal(OR),
  z.literal(OPERAND),
]);

export const OffchainResolverSchema = z.union([
  z.literal(RESOLVER_NODE_ONCHAIN_TAG),
  z.literal(RESOLVER_NODE_LIFI_PRICE_TAG),
  z.literal(RESOLVER_NODE_ALWAYS_TRUE),
  z.literal(RESOLVER_NODE_OPERATOR_TAG),
  z.literal(RESOLVER_NODE_ZERO_EX_PRICE_TAG),
  z.literal(RESOLVER_NODE_RECEIVED_RECENTLY_TAG),
  z.literal(RESOLVER_NODE_HEALTH_FACTOR_TAG),
]);

export type OffchainResolver = z.infer<typeof OffchainResolverSchema>;

export const OffchainOperandSchema = z.object({
  resolver: OffchainResolverSchema,
  resolverArgs: z.string(),
  triggerResolverAddress: addressLikeString.optional(),
});

export type OffchainOperand = z.infer<typeof OffchainOperandSchema>;

export const OffchainResolverNodeSchema = z.object({
  logicType: LogicTypeSchema.transform((value) => Number(value)),
  operand: OffchainOperandSchema,
  childrenIndexes: z.array(z.number()),
});

export type OffchainResolverNode = z.infer<typeof OffchainResolverNodeSchema>;

export const OffchainResolverTreeSchema = z.array(OffchainResolverNodeSchema);

export type OffchainResolverTree = z.infer<typeof OffchainResolverTreeSchema>;

export const MAINNET_CHAIN_ID = 1;
export const SEPOLIA_CHAIN_ID = 11155111;
export const POLYGON_CHAIN_ID = 137;
export const BSC_CHAIN_ID = 56;
export const OPTIMISM_CHAIN_ID = 10;
export const FANTOM_CHAIN_ID = 250;
export const CELO_CHAIN_ID = 42220;
export const AVALANCHE_CHAIN_ID = 43114;
export const ARBITRUM_CHAIN_ID = 42161;
export const BASE_CHAIN_ID = 8453;

export const RecentlyReceivedSchema = z.object({
  tokenAddress: addressLikeString,
  receiver: addressLikeString,
  amount: z.string(),
  blockDiff: z.number(),
});

export type RecentlyReceived = z.infer<typeof RecentlyReceivedSchema>;

const AcceptedHealthFactorTypes = z.literal("aave_v3");
// const AcceptedHealthFactorTypes = z.union([
//   z.literal("aave_v3"),
//   z.literal("aave_v2"),
// ]);
export type AcceptedHealthFactor = z.infer<typeof AcceptedHealthFactorTypes>;

export const HealthFactorSchema = z.object({
  lendingPoolAddress: addressLikeString,
  protocol: AcceptedHealthFactorTypes,
  target: addressLikeString,
  healthFactor: z.string(),
  condition: ConditionSchema,
});

export type HealthFactor = z.infer<typeof HealthFactorSchema>;
