import { AuthUser } from "../../auth/getAuthUser";
import { SwapType } from "../../graphql/generated/types.generated";
import { ConfirmationMapper } from "../schema.mappers";
import { getTransactionConfirmations } from "../util/getTransactionConfirmations";
import { mapDelegateBatchTransaction } from "./mapDelegateBatchTransaction";
import { mapDelegateSmartContractTransaction } from "./mapDelegateSmartContractTransaction";
import { mapDelegateSwap } from "./mapDelegateSwap";
import { mapDelegateTransfer } from "./mapDelegateTransfer";
import { mapOwnerBatchTransaction } from "./mapOwnerBatchTransaction";
import { mapOwnerSmartContractTransaction } from "./mapOwnerSmartContractTransaction";
import { mapOwnerSwap } from "./mapOwnerSwap";
import { mapOwnerTransfer } from "./mapOwnerTransfer";
import { mapRejectTransaction } from "./mapRejectTransaction";
import { mapSafeOwnershipUpdateTransaction } from "./mapSafeOwnershipUpdateTransaction";
import { mapStartAutomationTransaction } from "./mapStartAutomationTransaction";
import { mapUpdatePolicyTransaction } from "./mapUpdatePolicyTransaction";
import { mapWalletConnectTransaction } from "./mapWalletConnectTransaction";
import { unreachable } from "@fountain/common/src/Assert";
import { Lazy } from "@fountain/common/src/Lazy";
import { SafeId, UserId } from "@fountain/drizzle/src/database/schema";
import { getSafeNonce } from "@fountain/drizzle/src/safe/util/getSafeNonce";
import { getSafeOwners } from "@fountain/drizzle/src/safe/util/getSafeOwners";
import { getSafeThreshold } from "@fountain/drizzle/src/safe/util/getSafeThreshold";
import {
  Transaction,
  TransactionId,
} from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getWalletsForUser } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  ExecutionDetails,
  getExecutedSafeTransactions,
} from "@fountain/protocol-sdk";
import { getIsBatchTransaction } from "@fountain/protocol-sdk/src/transactions/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

/**
 * {@link Lazy} bindings, meant to be shared by sub-resolvers for Transaction
 * information.
 * */
export type TransactionContext = Readonly<{
  tx: Readonly<{
    id: TransactionId;
  }>;
  safe: Readonly<{
    address: Address;
    chainId: ChainId;
  }>;
  confirmations: Lazy<ReadonlyArray<ConfirmationMapper>>;
  currentNonce: Lazy<Readonly<number>>;
  safeThreshold: Lazy<Readonly<number>>;
  executedSafeTransactions: Lazy<
    ReadonlyMap<TransactionHash, ExecutionDetails>
  >;
  callerWalletAddresses: Lazy<ReadonlyArray<Address>>;
  owners: Lazy<ReadonlyArray<Address>>;
}>;

export const TransactionContext = {
  make({
    tx,
    safe,
    authUser,
  }: {
    tx: Readonly<{
      id: TransactionId;
    }>;
    safe: Readonly<{ address: Address; chainId: ChainId }>;
    authUser: AuthUser;
  }): TransactionContext {
    return {
      tx: {
        id: tx.id,
      },
      safe: {
        address: safe.address,
        chainId: safe.chainId,
      },
      confirmations: Lazy.ofProvider(() =>
        getTransactionConfirmations({
          transactionId: tx.id,
          safeAddress: safe.address,
          chainId: safe.chainId,
        }),
      ),
      currentNonce: Lazy.ofProvider(() =>
        getSafeNonce(safe.chainId, safe.address),
      ),
      safeThreshold: Lazy.ofProvider(() =>
        getSafeThreshold(safe.chainId, safe.address),
      ),
      owners: Lazy.ofProvider(() => getSafeOwners(safe.chainId, safe.address)),
      callerWalletAddresses: Lazy.ofProvider(async () => {
        if (authUser?.user?.id === undefined) return [];

        const wallets = await getWalletsForUser(authUser.user.id);
        return wallets.map((x) => Address.ofStringOrThrow(x.address));
      }),
      executedSafeTransactions: Lazy.ofProvider(() =>
        getExecutedSafeTransactions(safe.chainId, safe.address),
      ),
    };
  },
} as const;

export type BaseTransactionMapper = {
  transactionId: TransactionId;
  safeId: SafeId;
  safeAddress: Address;
  chainId: ChainId;
  txData: {
    to: Address;
    value: string;
    data: string;
    operation: 0 | 1;
  };
  createdById: UserId;
  createdAt: Date;
  context: TransactionContext;
};

export type TransferMapper = {
  transfer: {
    toAddress: Address;
    amount: bigint;
    tokenAddress: Address;
  };
};

export type SwapMapper = {
  swap: {
    sellToken: Address;
    buyToken: Address;
    sellAmount: bigint;
    buyAmount: bigint | null;
    recipient: Address;
    type: SwapType;
  };
};

export type ConnectMapper = {
  topic: string;
  pairingTopic: string;
  sourceName: string;
  eventId: string | null;
};

export type OwnerTransactionMapper = BaseTransactionMapper & {
  nonce: number;
  safeTxHash: TransactionHash;
};

export type DelegateTransactionMapper = BaseTransactionMapper & {
  delegateAddress: Address;
  groupId: string;
  transactionIndex: number;
  delegateTxHash: TransactionHash;
};

export const mapTransaction = ({
  tx,
  context,
}: {
  tx: Transaction;
  context: TransactionContext;
}) => {
  switch (tx.tableName) {
    case "owner_transfers":
      return mapOwnerTransfer({ tx, context });
    case "owner_swaps":
      return mapOwnerSwap({ tx, context });
    case "owner_smart_contract_transactions":
      return getIsBatchTransaction({
        chainId: context.safe.chainId,
        toAddress: tx.to,
      })
        ? mapOwnerBatchTransaction({ tx, context })
        : mapOwnerSmartContractTransaction({ tx, context });
    case "reject_transactions":
      return mapRejectTransaction({ tx, context });
    case "policy_update_transactions":
      return mapUpdatePolicyTransaction({ tx, context });
    case "safe_ownership_transactions":
      return mapSafeOwnershipUpdateTransaction({ tx, context });
    case "delegate_transfers":
      return mapDelegateTransfer({ tx, context });
    case "delegate_swaps":
      return mapDelegateSwap({ tx, context });
    case "delegate_smart_contract_transactions":
      return getIsBatchTransaction({
        chainId: context.safe.chainId,
        toAddress: tx.to,
      })
        ? mapDelegateBatchTransaction({ tx, context })
        : mapDelegateSmartContractTransaction({ tx, context });
    case "start_automation_transactions":
      return mapStartAutomationTransaction({ tx, context });
    case "wallet_connect_txs":
      return mapWalletConnectTransaction({ tx, context });
    default:
      return unreachable(tx);
  }
};
