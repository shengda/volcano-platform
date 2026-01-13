import { SignerClassification } from "../../graphql/generated/types.generated";
import {
  ExternalWalletMapper,
  InternalWalletMapper,
} from "../../wallet/schema.mappers";
import { ConfirmationMapper } from "../schema.mappers";
import { Lazy } from "@fountain/common/src/Lazy";
import { getSafeDelegates } from "@fountain/drizzle/src/safe/util/getSafeDelegates";
import { getSafeOwners } from "@fountain/drizzle/src/safe/util/getSafeOwners";
import {
  Signature,
  getSignatures,
} from "@fountain/drizzle/src/transaction/database/getSignatures";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

/**
 * Given the ID of a transaction, fetches all of its confirmations.
 *
 * Since we're already needing to fetch data regarding the wallet in order to,
 * classify the signature type, also returns all wallet information.
 */
export async function getTransactionConfirmations({
  transactionId,
  safeAddress,
  chainId,
  lazyFetchers,
}: {
  transactionId: TransactionId;
  safeAddress: Address;
  chainId: ChainId;
  lazyFetchers?: {
    owners: Lazy<ReadonlyArray<Address>>;
    delegates: Lazy<ReadonlyArray<Address>>;
  };
}): Promise<ReadonlyArray<ConfirmationMapper>> {
  const rows = await getSignatures({ transactionId });

  const lazyFetchOwners = lazyFetchers
    ? lazyFetchers.owners
    : Lazy.ofProvider(() => getSafeOwners(chainId, safeAddress));

  const lazyFetchDelegates = lazyFetchers
    ? lazyFetchers.delegates
    : Lazy.ofProvider(() => getSafeDelegates(chainId, safeAddress));

  return Promise.all(
    rows.map(
      async (row): Promise<ConfirmationMapper> => ({
        wallet: walletForRow(row),
        signature: row.signature,
        createdAt: row.createdAt,
        signerClassification: await signatureClassificationForRow({
          walletAddress: row.walletAddress,
          lazyFetchOwners,
          lazyFetchDelegates,
        }),
      }),
    ),
  );
}

function walletForRow({
  walletAddress,
  walletCreatedAt,
  walletContactId,
  walletOrganizationId,
  walletCreatedBy,
  walletStatus,
  walletId,
  walletName,
  walletType,
  walletChainIds,
}: Signature): InternalWalletMapper | ExternalWalletMapper {
  return {
    __typename: walletType === "EXTERNAL" ? "ExternalWallet" : "InternalWallet",
    walletId: walletId,
    contactId: walletContactId,
    organizationId: walletOrganizationId,
    createdBy: walletCreatedBy,
    status: walletStatus,
    name: walletName,
    address: walletAddress,
    createdAt: walletCreatedAt,
    chainIds: walletChainIds,
  };
}

async function signatureClassificationForRow({
  walletAddress,
  lazyFetchOwners,
  lazyFetchDelegates,
}: {
  walletAddress: Address;
  groupIds?: string[];
  lazyFetchOwners: Lazy<ReadonlyArray<Address>>;
  lazyFetchDelegates: Lazy<ReadonlyArray<Address>>;
}): Promise<SignerClassification> {
  const owners = await lazyFetchOwners();
  if (owners.includes(walletAddress)) return "Owner";

  const delegates = await lazyFetchDelegates();
  if (delegates.includes(walletAddress)) return "Delegate";

  return "Stale";
}
