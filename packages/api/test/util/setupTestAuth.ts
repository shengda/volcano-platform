import { buildOrg, buildUserToOrg } from "../../src/organization/test/buildOrg";
import { buildUser } from "../../src/user/tests/buildUser";
import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { ImportSafeMutation } from "../graphql/generated/graphql";
import { buildUserInOrg } from "./buildDbEntries";
import { importSafe } from "./importSafe";
import { faker } from "@faker-js/faker";
import { ContactId, OrganizationId, contacts } from "@fountain/drizzle";
import { setConfig } from "@fountain/drizzle/src/config";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { HDNodeWallet } from "ethers";
import { AsyncReturnType } from "type-fest";

export type TestApiAuth = {
  user: AsyncReturnType<typeof buildUser>;
  delegate: AsyncReturnType<typeof buildUser>;
  org: AsyncReturnType<typeof buildOrg>;
  wallets: AsyncReturnType<typeof buildWallet>[];
  contact: typeof contacts.$inferSelect;
  safe: ImportSafeMutation["importSafe"];
};

export const setupTestAuth = async (
  safeAddress: Address,
  chainId: ChainId,
  owners: readonly HDNodeWallet[],
): Promise<TestApiAuth> => {
  const { user, org, contact, delegate } = await setupUserAndOrg();
  const { wallets, safe } = await setupWalletsAndSafe({
    orgId: org.id,
    contactId: contact.id,
    safeAddress,
    chainId,
    owners,
  });

  return {
    user,
    delegate,
    org,
    wallets,
    contact,
    safe,
  };
};

export const setupUserAndOrg = async () => {
  const { user, org, contact } = await buildUserInOrg({ role: "ADMIN" });
  const delegate = await buildUser();
  await buildUserToOrg({
    organizationId: org.id,
    userId: delegate.id,
    role: "USER",
    userStatus: "ACTIVE",
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);
  return { user, org, contact, delegate };
};

export const setupWalletsAndSafe = async ({
  orgId,
  contactId,
  safeAddress,
  chainId,
  owners,
}: {
  orgId: OrganizationId;
  contactId: ContactId;
  safeAddress: Address;
  chainId: ChainId;
  owners: readonly HDNodeWallet[];
}): Promise<{
  wallets: AsyncReturnType<typeof buildWallet>[];
  safe: ImportSafeMutation["importSafe"];
}> => {
  const walletList: AsyncReturnType<typeof buildWallet>[] = [];
  for (const owner of owners) {
    const wallet = await buildWallet({
      address: Address.ofStringOrThrow(owner.address),
      contactId: contactId,
      organizationId: orgId,
      name: faker.finance.accountName(),
      chainIds: [ChainId.ANY_CHAIN_ID],
    });
    walletList.push(wallet);
  }

  const safeResult = await importSafe(orgId, "TestSafe", safeAddress, chainId);

  return { wallets: walletList, safe: safeResult.importSafe };
};
