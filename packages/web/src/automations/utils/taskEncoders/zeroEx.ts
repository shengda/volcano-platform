import {
  TransactionBuilderTaskType,
  TransactionBuilderTask,
} from "../../transaction-builder/tasks-editor/tasks.types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  OffchainTransactionGenerator,
  PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR,
  ZERO_EX_TRANSACTION_GENERATOR,
} from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import {
  ZeroExApiWrapperArgs,
  ZeroExPercentageArgs,
  ZeroExSupportedNetworksSchema,
} from "@fountain/web3-functions/web3-functions/automation-manager/zero-ex/types";

export const prepareZeroExSwapData = (
  chainId: ChainId,
  task: TransactionBuilderTask,
  validateAmount: boolean = true,
): ZeroExApiWrapperArgs | ZeroExPercentageArgs => {
  if (task.type !== TransactionBuilderTaskType.ZeroEx) {
    throw new Error("Invalid task type for zeroex swap");
  }

  if (!task.data) throw new Error("Missing data for LiFi swap task");
  const sellToken = task.data.pay.asset;
  if (!sellToken) throw new Error("Missing input token");
  const sellAmount = task.data.pay.value;
  const buyAmount = task.data.receive.value;
  if (validateAmount && !sellAmount && !buyAmount)
    throw new Error("Missing buy or sell amount");
  const outputToken = task.data.receive.asset;
  if (!outputToken) throw new Error("Missing output token");
  const slippage = Number(task.data.slippage);
  if (!slippage) throw new Error("Missing output token");

  if (isNaN(slippage) || slippage < 0 || slippage > 100)
    throw new Error("Invalid slippage");
  if (task.data.pay.unit === "percentage") {
    if (!task.data.pay.value) throw new Error("Missing pay value");
    return {
      chainId: ZeroExSupportedNetworksSchema.parse(Number(chainId)),
      // todo fraction -> percentage
      sellPercentage: Number(task.data.pay.value),
      apiParams: {
        sellToken: sellToken.address,
        buyToken: outputToken.address,
        sellAmount: undefined,
        buyAmount: undefined, // when we actually want to swap, we should leave this undefined (cant specify both for a future automation)
        slippagePercentage: (slippage / 100).toString(),
        // gasPrice: z.string().optional(),
        // takerAddress: z.string().optional(),
        // excludedSources: z.string().optional(),
        // includedSources: z.string().optional(),
        // skipValidation: z.boolean().optional(),
        // feeRecipient: z.string().optional(),
        // buyTokenPercentageFee: z.string().optional(),
        // priceImpactProtectionPercentage: z.string().optional(),
        // feeRecipientTradeSurplus: z.string().optional(),
      },
    };
  }

  return {
    chainId: ZeroExSupportedNetworksSchema.parse(Number(chainId)),
    apiParams: {
      sellToken: sellToken.address,
      buyToken: outputToken.address,
      sellAmount: sellAmount?.toString(),
      buyAmount: undefined, // when we actually want to swap, we should leave this undefined (cant specify both for a future automation)
      slippagePercentage: (slippage / 100).toString(),
      // gasPrice: z.string().optional(),
      // takerAddress: z.string().optional(),
      // excludedSources: z.string().optional(),
      // includedSources: z.string().optional(),
      // skipValidation: z.boolean().optional(),
      // feeRecipient: z.string().optional(),
      // buyTokenPercentageFee: z.string().optional(),
      // priceImpactProtectionPercentage: z.string().optional(),
      // feeRecipientTradeSurplus: z.string().optional(),
    },
  };
};

export const makeOffchainZeroExSwapTx = (
  chainId: ChainId,
  task: TransactionBuilderTask,
): OffchainTransactionGenerator => {
  if (task.type !== TransactionBuilderTaskType.ZeroEx) {
    throw new Error("Invalid task type for zeroex swap");
  }

  // currently only allow input to be percentage
  if (task.data?.pay.unit === "percentage") {
    return {
      generator: PERCENTAGE_ZERO_EX_TRANSACTION_GENERATOR,
      transactionArgs: JSON.stringify(prepareZeroExSwapData(chainId, task)),
    };
  }

  return {
    generator: ZERO_EX_TRANSACTION_GENERATOR,
    transactionArgs: JSON.stringify(prepareZeroExSwapData(chainId, task)),
  };
};
