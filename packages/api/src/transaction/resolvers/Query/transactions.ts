import { mapTransaction } from "../../mapping/mapTransaction";
import { getTransactionConfirmations } from "../../util/getTransactionConfirmations";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { Lazy } from "@fountain/common/src/Lazy";
import {
  isNotNullish,
  requireNotNullish,
} from "@fountain/common/src/Undefined";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeDelegates } from "@fountain/drizzle/src/safe/util/getSafeDelegates";
import { getSafeNonce } from "@fountain/drizzle/src/safe/util/getSafeNonce";
import { getSafeOwners } from "@fountain/drizzle/src/safe/util/getSafeOwners";
import { getSafeThreshold } from "@fountain/drizzle/src/safe/util/getSafeThreshold";
import { getTransactions } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { getWalletsForUser } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  ExecutionDetails,
  getExecutedSafeTransactions,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const transactions: NonNullable<QueryResolvers["transactions"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo || !authInfo.user) throw new Error("Unauthenticated");

  // TODO: also check user permissions.
  assertOrganizationAccess(authInfo.user, input.organizationId);

  if (isNotNullish(input.transactionTypes)) {
    if (input.transactionTypes.length === 0) {
      throw new Error(
        "Bad Request: If set, `transactionTypes` must not be empty.",
      );
    }
  }
  const confirmationMin = input.minimumConfirmationsCollected ?? 0;
  const txs = await getTransactions({
    organizationId: input.organizationId,
    safeId: input.safeId ?? undefined,
    confirmationMin: confirmationMin,
    transactionTypes: input.transactionTypes ?? undefined,
    chainId: input.chainId ?? undefined,
    automationTxTypes: input.automationTxTypes ?? undefined,
  });

  // Cache execution details providers, so resolvers only need to query this
  // once per safe.
  const executionDetailsBySafe: Map<
    ChainAddress,
    Lazy<ReadonlyMap<TransactionHash, ExecutionDetails>>
  > = new Map();
  const safeThresholdBySafe: Map<
    ChainAddress,
    Lazy<Readonly<number>>
  > = new Map();
  const currentNonceBySafe: Map<
    ChainAddress,
    Lazy<Readonly<number>>
  > = new Map();
  const ownersBySafe: Map<
    ChainAddress,
    Lazy<ReadonlyArray<Address>>
  > = new Map();
  const delegatesBySafe: Map<
    ChainAddress,
    Lazy<ReadonlyArray<Address>>
  > = new Map();

  for (const tx of txs) {
    const address = Address.ofStringOrThrow(tx.safeAddress);
    executionDetailsBySafe.set(
      ChainAddress.of(tx.chainId, address),
      Lazy.ofProvider(() => getExecutedSafeTransactions(tx.chainId, address)),
    );
    safeThresholdBySafe.set(
      ChainAddress.of(tx.chainId, address),
      Lazy.ofProvider(() => getSafeThreshold(tx.chainId, address)),
    );
    currentNonceBySafe.set(
      ChainAddress.of(tx.chainId, address),
      Lazy.ofProvider(() => getSafeNonce(tx.chainId, address)),
    );
    ownersBySafe.set(
      ChainAddress.of(tx.chainId, address),
      Lazy.ofProvider(() => getSafeOwners(tx.chainId, address)),
    );
    delegatesBySafe.set(
      ChainAddress.of(tx.chainId, address),
      Lazy.ofProvider(() => getSafeDelegates(tx.chainId, address)),
    );
  }

  const callerWalletAddresses = Lazy.ofProvider(async () => {
    if (authInfo?.user?.id === undefined) return [];

    const wallets = await getWalletsForUser(authInfo.user.id);
    return wallets.map((x) => Address.ofStringOrThrow(x.address));
  });

  return txs.map((tx) =>
    mapTransaction({
      tx: tx,
      context: {
        tx: tx,
        safe: {
          address: tx.safeAddress,
          chainId: tx.chainId,
        },
        confirmations: Lazy.ofProvider(() =>
          getTransactionConfirmations({
            transactionId: tx.id,
            safeAddress: tx.safeAddress,
            chainId: tx.chainId,
            lazyFetchers: {
              owners: requireNotNullish(
                ownersBySafe.get(ChainAddress.of(tx.chainId, tx.safeAddress)),
              ),
              delegates: requireNotNullish(
                delegatesBySafe.get(
                  ChainAddress.of(tx.chainId, tx.safeAddress),
                ),
              ),
            },
          }),
        ),
        currentNonce: (() => {
          const result = currentNonceBySafe.get(
            ChainAddress.of(tx.chainId, tx.safeAddress),
          );
          if (result === undefined) {
            throw new Error("Illegal state: lazy current nonce not present!");
          }
          return result;
        })(),
        safeThreshold: (() => {
          const result = safeThresholdBySafe.get(
            ChainAddress.of(tx.chainId, tx.safeAddress),
          );
          if (result === undefined) {
            throw new Error("Illegal state: lazy safe threshold not present!");
          }
          return result;
        })(),
        executedSafeTransactions: (() => {
          const result = executionDetailsBySafe.get(
            ChainAddress.of(tx.chainId, tx.safeAddress),
          );
          if (result === undefined) {
            throw new Error(
              "Illegal state: lazy safe transactions not present!",
            );
          }
          return result;
        })(),
        owners: (() => {
          const result = ownersBySafe.get(
            ChainAddress.of(tx.chainId, tx.safeAddress),
          );
          if (result === undefined) {
            throw new Error("Illegal state: lazy owners not present!");
          }
          return result;
        })(),
        callerWalletAddresses,
      },
    }),
  );
};
