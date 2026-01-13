import { ContactType } from "../../../test/graphql/generated/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildContact, generateIndividualContactInfo } from "./buildContact";
import { buildWallet, generateWalletInsert } from "./buildWallet";
import { setConfig } from "@fountain/drizzle/src/config";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { expect, it } from "vitest";

it("user creates new wallet owned by self", async () => {
  const { user, org, contact } = await buildUserInOrg({ role: "USER" });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const walletInsert = generateWalletInsert();
  const result = await buildWallet({
    name: walletInsert.name,
    address: walletInsert.address,
    organizationId: org.id,
    contactId: contact.id,
    chainIds: [ChainId.ETH_MAINNET],
  });

  if (result.data?.createWallet.__typename !== "InternalWallet") {
    throw new Error("Expected InternalWallet");
  }

  expect(result.data?.createWallet).toBeDefined();
  expect(result.data?.createWallet.contact.user).toBeDefined();
  expect(result.data?.createWallet.name).toEqual(walletInsert.name);
  expect(result.data?.createWallet.address).toEqual(walletInsert.address);
  expect(result.data?.createWallet.contact.user?.email).toEqual(user.email);
  expect(result.data?.createWallet.contact.user?.id).toEqual(user.id);
  expect(result.data?.createWallet.chainIds).toEqual([ChainId.ETH_MAINNET]);
});

it("admin creates new wallet owned by another", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const contactInfo = generateIndividualContactInfo();
  const contact = await buildContact({
    contactType: ContactType.External,
    individualContactInput: contactInfo,
    organizationId: org.id,
  });

  if (!contact.data?.createContact) {
    throw new Error("Expected contact created");
  }

  const walletInsert = generateWalletInsert();
  const result = await buildWallet({
    name: walletInsert.name,
    address: walletInsert.address,
    organizationId: org.id,
    contactId: contact.data.createContact.contactId,
    chainIds: [ChainId.BASE_MAINNET],
  });

  if (result.data?.createWallet.__typename !== "ExternalWallet") {
    throw new Error("Expected ExternalWallet");
  }

  expect(result.data?.createWallet).toBeDefined();
  expect(result.data?.createWallet.name).toEqual(walletInsert.name);
  expect(result.data?.createWallet.address).toEqual(walletInsert.address);
  expect(result.data?.createWallet.contact.firstName).toEqual(
    contactInfo.firstName,
  );
  expect(result.data?.createWallet.contact.lastName).toEqual(
    contactInfo.lastName,
  );
  expect(result.data?.createWallet.chainIds).toEqual([ChainId.BASE_MAINNET]);
});
