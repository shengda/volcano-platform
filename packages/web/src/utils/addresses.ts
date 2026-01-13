import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import { ExternalWallet, InternalWallet } from "../gql/generated/graphql";
import { generateRandomString } from "../lib/utils";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import { SafeCompact } from "../safes/hooks/useSafeCompact";
import { Email } from "@fountain/common/src/Email";
import { NATIVE_CURRENCY_ADDRESS, NULL_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export interface AddressAndNameType {
  name: string;
  address: string;
}

export type MinimalInternalWallet = Omit<InternalWallet, "contact"> & {
  contact: Omit<InternalWallet["contact"], "wallets">;
};

export type MinimalExternalWallet = Omit<ExternalWallet, "contact"> & {
  contact: Omit<ExternalWallet["contact"], "wallets">;
};

export type AddressType =
  | MinimalInternalWallet
  | MinimalExternalWallet
  | SafeCompact;

export const getAddressIdentifier = (address: AddressType): string => {
  switch (address.__typename) {
    case "InternalWallet":
    case "ExternalWallet":
      return address.walletId;
    case "Safe":
      return address.safeId;
    default:
      throw new Error(`Address type not supported: ${address.__typename}`);
  }
};

export const getAddressFromAddressType = (
  address: AddressType,
): Address | null => {
  switch (address.__typename) {
    case "InternalWallet":
    case "ExternalWallet":
      return address.address;
    case "Safe":
      return address.safeAddress;
    default:
      return null;
  }
};

export const createUnknownExternalAddress = (
  address: `0x${string}`,
): ExternalWallet => {
  return {
    __typename: "ExternalWallet",
    address: Address.ofStringOrThrow(address),
    contact: {
      contactId: generateRandomString(),
      createdAt: new Date().toString(),
      email: "unknown@contact.com" as Email,
      firstName: "Unknown",
      lastName: "Address",
      wallets: [],
      __typename: "ExternalContact",
    },
    createdAt: new Date().toString(),
    chainIds: [ChainId.ANY_CHAIN_ID],
    name: "Unknown Address",
    walletId: generateRandomString(),
  };
};

export const escapeNullAddressToNative = <T extends Address | `0x${string}`>(
  address: T,
): T => {
  return address === NULL_ADDRESS
    ? (NATIVE_CURRENCY_ADDRESS as T)
    : (address as T);
};

export const useGetAddressesAndNames = (props?: {
  preloadedRawSafes?: SafeCompact[];
  preloadedOrgWallets?: MinimalInternalWallet[];
}) => {
  const { preloadedRawSafes, preloadedOrgWallets } = props ?? {};
  const { wallets: fetchedWallets, loading: isWalletsLoading } =
    useOrganizationWallets();

  const { safes: fetchedSafes, loading: isSafesLoading } =
    useOrganizationSafesCompact(undefined, !!preloadedRawSafes, true);

  const orgWallets = preloadedOrgWallets ?? fetchedWallets;
  const rawSafes = preloadedRawSafes ?? fetchedSafes;

  const addressesAndNames = useMemo(() => {
    const wallets = orgWallets.map((w) => ({
      address: w.address,
      name: w.name,
    }));
    const safes = rawSafes.map((s) => ({
      address: s.safeAddress,
      name: s.name,
    }));
    return [...wallets, ...safes];
  }, [orgWallets, rawSafes]);

  return { addressesAndNames, loading: isWalletsLoading || isSafesLoading };
};
