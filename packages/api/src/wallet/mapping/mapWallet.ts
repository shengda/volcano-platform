import { OrganizationId, UserId } from "@fountain/drizzle";
import { WalletId, ContactId } from "@fountain/drizzle";
import { config } from "@fountain/drizzle/src/config";
import { verifyAsymmetricSignature } from "@fountain/drizzle/src/config/kms";
import { getWallet } from "@fountain/drizzle/src/wallet/database/getWallet";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { AsyncReturnType } from "type-fest";

type Wallet = AsyncReturnType<typeof getWallet>;

type BaseWalletMapper = {
  walletId: WalletId;
  contactId: ContactId;
  organizationId: OrganizationId;
  createdBy: UserId;
  status: Wallet["status"];
  name: string;
  address: Address;
  createdAt: Date;
  chainIds: ChainId[];
};

export type InternalWalletMapper = BaseWalletMapper & {
  __typename: "InternalWallet";
};

export type ExternalWalletMapper = BaseWalletMapper & {
  __typename: "ExternalWallet";
};

export const mapInternalWallet = (wallet: Wallet): InternalWalletMapper =>
  ({
    __typename: "InternalWallet",
    walletId: wallet.id,
    contactId: wallet.contactId,
    organizationId: wallet.organizationId,
    createdBy: wallet.createdBy,
    status: wallet.status,
    name: wallet.name,
    address: wallet.address,
    createdAt: wallet.createdAt,
    chainIds: wallet.chainIds,
  }) as const;

export const mapExternalWallet = (wallet: Wallet): ExternalWalletMapper =>
  ({
    __typename: "ExternalWallet",
    walletId: wallet.id,
    contactId: wallet.contactId,
    organizationId: wallet.organizationId,
    createdBy: wallet.createdBy,
    status: wallet.status,
    name: wallet.name,
    address: wallet.address,
    createdAt: wallet.createdAt,
    chainIds: wallet.chainIds,
  }) as const;

const verifyWalletSignature = async (wallet: Wallet) => {
  const signature = wallet.signature;
  if (!signature) {
    throw new Error("Signature not found");
  }
  const data = {
    name: wallet.name,
    address: wallet.address,
    status: wallet.status,
    organizationId: wallet.organizationId,
    contactId: wallet.contactId,
    createdBy: wallet.createdBy,
    chainIds: wallet.chainIds,
  };
  const isValid = await verifyAsymmetricSignature({ data, signature });
  if (!isValid) {
    throw new Error("*** Invalid signature ***");
  }
};

export const mapWallet = async (wallet: Wallet) => {
  if (config("server.environment") !== "local") {
    await verifyWalletSignature(wallet);
  }
  switch (wallet.contact.type) {
    case "INTERNAL":
      return mapInternalWallet(wallet);
    case "EXTERNAL":
      return mapExternalWallet(wallet);
  }
};
