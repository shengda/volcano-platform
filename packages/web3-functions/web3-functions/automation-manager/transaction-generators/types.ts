import z from "zod";
import { UnvalidatedZeroExApiArgsWrapperSchema } from "../zero-ex/types";
import { addressLikeString } from "../resolvers/types";

export const BATCH_TRANSACTION_GENERATOR = "batch";
export const LIFI_TRANSACTION_GENERATOR = "lifi";
export const COLLATERAL_MANAGEMENT_TRANSACTION_GENERATOR = "collat_management";
export const COLLATERAL_MANAGEMENT_REMOVE_POSITION_TRANSACTION_GENERATOR =
  "collat_management_remove_position";
export const ZERO_EX_TRANSACTION_GENERATOR = "zero_ex";
export const PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR = "percentage_zero_ex";
export const SIMPLE_TRANSACTION_GENERATOR = "simple";
export const LP_REMOVER_TRANSACTION_GENERATOR = "lp_remover";

export const CALL = 0;
export const DELEGATE_CALL = 1;

export const TxSchema = z.object({
  to: z.string(),
  data: z.string(),
  value: z.string(),
  operation: z.union([z.literal(CALL), z.literal(DELEGATE_CALL)]),
});

export type Tx = z.infer<typeof TxSchema>;

export const OffchainTransactionGeneratorSchema = z.object({
  generator: z.string(),
  transactionArgs: z.string(),
});

export type OffchainTransactionGenerator = z.infer<
  typeof OffchainTransactionGeneratorSchema
>;

export const BatchGeneratorSchema = z.array(OffchainTransactionGeneratorSchema);

export const LpRemoverSchema = z.object({
  // we need the unvalidated args here because we don't know the sell amount yet
  swapArgs: UnvalidatedZeroExApiArgsWrapperSchema,
  // to help speed up querying, can pass in a fromBlock (probably the one that the automation started with)
  fromBlock: z.number().optional(),
});

export type LpRemover = z.infer<typeof LpRemoverSchema>;

const missingTopUpBalanceMode = z
  .union([z.literal("margin"), z.literal("currentBalance")])
  .default("currentBalance");
export type MissingTopUpBalanceMode = z.infer<typeof missingTopUpBalanceMode>;

const healthFactorActOn = z.union([
  z.literal("overcollat"),
  z.literal("undercollat"),
]);
// TODO include this in collatmanagement schema (so you can make the collat manager only do one of the two if you desire)
export type HealthFactorActOn = z.infer<typeof healthFactorActOn>;

// right now this is assumed to be for aave
// Base schema for collateral management
export const BaseCollatManagementSchema = z.object({
  targetHealthFactor: z.number(),
  oracleAddress: addressLikeString,
  collateralToken: addressLikeString,
  collatTokenDecimals: z.number(), // need this to scale the collateral amount
  lendingPoolAddress: addressLikeString,
  lendingProtocol: z.literal("aave_v3"),
});

export const CollatManagementSchema = BaseCollatManagementSchema.extend({
  missingTopUpBalanceMode,
});

// right now this is only for curve
export const CollatManagementRemovePositionSchema =
  BaseCollatManagementSchema.extend({
    positionPoolAddress: addressLikeString, // the yielding pool to remove from (when depositing more collateral) or adding to (when withdrawing collateral)
    positionProtocol: z.literal("curve"), // todo support more DTL
    coinIndex: z.number(), // the index of the coin in the pool
    numCoins: z.number(), // the number of coins in the pool
    removeOrFeedOn: z.array(healthFactorActOn), // for over or undercollat, whether to remove from pool or feed on pool (ie may only want one of the two)
    liquidityRemovalSlippage: z.number().lt(1), // if we are removing liquidity, how much slippage are we willing to accept
  });

export type CollatManagement = z.infer<typeof CollatManagementSchema>;
export type CollatManagementRemovePosition = z.infer<
  typeof CollatManagementRemovePositionSchema
>;
