import { CONTACTS_WITH_WALLETS_DOC } from "../../address-book/hooks/useGetContact";
import { CONTACTS_DOC } from "../../address-book/hooks/useOrganizationContacts";
import { WALLET_GROUPS_DOC } from "../../address-book/hooks/useOrganizationWalletGroups";
import { ORGANIZATION_WALLETS_DOC } from "../../address-book/hooks/useOrganizationWallets";
import {
  invalidateByDocument as invalidateQueriesForCache,
  invalidateByType as invalidateByTypeForCache,
  TypeForInvalidation,
} from "../../lib/apollo";
import { ORGANIZATION_DOC } from "../../organization";
import { COMPACT_SAFES_DOC } from "../../safes/hooks/useOrganizationSafesCompact";
import { SAFES_WITH_BALANCE_DOC } from "../../safes/hooks/useOrganizationSafesWithBalances";
import { SAFES_WITH_DELEGATES_DOC } from "../../safes/hooks/useOrganizationSafesWithDelegates";
import { COMPACT_SAFE_DOC } from "../../safes/hooks/useSafeCompact";
import { SAFE_WITH_BALANCE_DOC } from "../../safes/hooks/useSafeWithBalance";
import { SAFE_WITH_BALANCE_AND_POLICIES_DOC } from "../../safes/hooks/useSafeWithBalanceAndPolicies";
import { SAFE_WITH_DELEGATES_DOC } from "../../safes/hooks/useSafeWithDelegates";
import { SAFE_WITH_POLICIES_DOC } from "../../safes/hooks/useSafeWithPolicies";
import { MEMBER_DOC } from "../../team/docs";
import { SMART_CONTRACTS_ABIS_DOC } from "../../transactions/hooks/useCustomSmartContractsAbis";
import {
  SAFE_TRANSACTIONS_DOC,
  TRANSACTION_WITH_CONFIRMATIONS_DOC,
  TRANSACTION_DOC,
} from "../../transactions/utils/getTransaction";
import {
  SAFE_TRANSACTIONS_WITH_NONCE_AND_CREATED_BY_DOC,
  SAFE_TRANSACTIONS_WITH_NONCE_DOC,
} from "../../transactions/utils/graphql";
import { ORG_TEMPLATES_DOC } from "./useOrgTemplates";
import { USER_ORGANIZATIONS } from "./useUserOrgs";
import { DocumentNode, useApolloClient } from "@apollo/client";
import { useCallback } from "react";

export const useInvalidateQueries = () => {
  const client = useApolloClient();

  const invalidateByDocument = useCallback(
    (nodes: DocumentNode[]) => invalidateQueriesForCache(client.cache, nodes),
    [client.cache],
  );

  const invalidateByType = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (type: TypeForInvalidation, ids?: any[]) =>
      invalidateByTypeForCache(client.cache, type, ids),
    [client.cache],
  );

  const invalidateSafes = useCallback(() => {
    invalidateByDocument([
      COMPACT_SAFE_DOC,
      SAFE_WITH_DELEGATES_DOC,
      SAFE_WITH_BALANCE_DOC,
      SAFE_WITH_POLICIES_DOC,
      SAFE_WITH_BALANCE_AND_POLICIES_DOC,
      COMPACT_SAFES_DOC,
      SAFES_WITH_DELEGATES_DOC,
      SAFES_WITH_BALANCE_DOC,
    ]);
  }, [invalidateByDocument]);

  const invalidateCustomAbis = useCallback(() => {
    invalidateByDocument([SMART_CONTRACTS_ABIS_DOC]);
  }, [invalidateByDocument]);

  const invalidateOrganizations = useCallback(() => {
    invalidateByDocument([ORGANIZATION_DOC, USER_ORGANIZATIONS]);
  }, [invalidateByDocument]);

  const invalidateMembers = useCallback(() => {
    invalidateByType("Member");
    invalidateByDocument([MEMBER_DOC]);
    invalidateOrganizations();
  }, [invalidateByType, invalidateByDocument, invalidateOrganizations]);

  const invalidateTransactions = useCallback(() => {
    invalidateByDocument([
      TRANSACTION_DOC,
      TRANSACTION_WITH_CONFIRMATIONS_DOC,
      SAFE_TRANSACTIONS_DOC,
      SAFE_TRANSACTIONS_WITH_NONCE_DOC,
      SAFE_TRANSACTIONS_WITH_NONCE_AND_CREATED_BY_DOC,
    ]);
  }, [invalidateByDocument]);

  const invalidateWalletGroups = useCallback(() => {
    invalidateByDocument([WALLET_GROUPS_DOC]);
  }, [invalidateByDocument]);

  const invalidateContacts = useCallback(() => {
    invalidateByType("InternalContact");
    invalidateByType("ExternalContact");
    invalidateByDocument([CONTACTS_DOC, CONTACTS_WITH_WALLETS_DOC]);
  }, [invalidateByDocument, invalidateByType]);

  const invalidateWallets = useCallback(() => {
    invalidateByType("InternalWallet");
    invalidateByType("ExternalWallet");
    invalidateByDocument([ORGANIZATION_WALLETS_DOC]);
    invalidateWalletGroups();
  }, [invalidateByType, invalidateByDocument, invalidateWalletGroups]);

  const invalidateTemplates = useCallback(() => {
    invalidateByDocument([ORG_TEMPLATES_DOC]);
  }, [invalidateByDocument]);

  return {
    invalidateByDocument,
    invalidateByType,
    invalidateSafes,
    invalidateCustomAbis,
    invalidateOrganizations,
    invalidateMembers,
    invalidateTransactions,
    invalidateWalletGroups,
    invalidateWallets,
    invalidateContacts,
    invalidateTemplates,
  };
};
