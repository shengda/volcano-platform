import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { ContactType } from "../../../test/graphql/generated/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import {
  buildContact,
  generateIndividualContactInfo,
  generateOrganizationContactInfo,
} from "./buildContact";
import { buildWallet } from "./buildWallet";
import { faker } from "@faker-js/faker";
import { setConfig } from "@fountain/drizzle/src/config";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("admin creates internal individual contact", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  // Create new internal individual contact
  const contactInfo = generateIndividualContactInfo();
  const result = await buildContact({
    contactType: ContactType.Internal,
    individualContactInput: contactInfo,
    organizationId: org.id,
  });

  if (result.data?.createContact.__typename !== "InternalContact") {
    throw new Error("Expected InternalContact");
  }
  expect(result.data?.createContact).toBeDefined();
  expect(result.data?.createContact.firstName).toEqual(contactInfo.firstName);
  expect(result.data?.createContact.lastName).toEqual(contactInfo.lastName);
  expect(result.data?.createContact.email).toEqual(contactInfo.email);

  // Create new wallets for the contact
  const wallet1 = await buildWallet({
    contactId: result.data.createContact.contactId,
    organizationId: org.id,
    address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
    name: "Test Wallet 1",
    chainIds: [ChainId.ANY_CHAIN_ID],
  });
  const wallet2 = await buildWallet({
    contactId: result.data.createContact.contactId,
    organizationId: org.id,
    address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
    name: "Test Wallet 2",
    chainIds: [ChainId.ETH_MAINNET, ChainId.ETH_SEPOLIA],
  });

  // Query the created contact
  const contactId = result.data?.createContact.contactId;
  const queryResult = await executor({
    document: GET_CONTACT_DOC,
    variables: {
      input: contactId,
    },
  });
  assertSingleValue(queryResult);

  expect(queryResult.data?.contact).toBeDefined();
  expect(queryResult.data?.contact?.__typename).toEqual("InternalContact");
  expect(queryResult.data?.contact?.firstName).toEqual(contactInfo.firstName);
  expect(queryResult.data?.contact?.lastName).toEqual(contactInfo.lastName);
  expect(queryResult.data?.contact?.email).toEqual(contactInfo.email);

  expect(queryResult.data?.contact?.wallets).toBeDefined();
  expect(queryResult.data?.contact?.wallets).toHaveLength(2);
  expect(queryResult.data?.contact?.wallets[0]?.walletId).toEqual(
    wallet1.data?.createWallet.walletId,
  );
  expect(queryResult.data?.contact?.wallets[0]?.name).toEqual(
    wallet1.data?.createWallet.name,
  );
  expect(queryResult.data?.contact?.wallets[0]?.address).toEqual(
    wallet1.data?.createWallet.address,
  );
  expect(queryResult.data?.contact?.wallets[0]?.chainIds).toEqual(
    wallet1.data?.createWallet.chainIds,
  );
  expect(queryResult.data?.contact?.wallets[1]?.walletId).toEqual(
    wallet2.data?.createWallet.walletId,
  );
  expect(queryResult.data?.contact?.wallets[1]?.name).toEqual(
    wallet2.data?.createWallet.name,
  );
  expect(queryResult.data?.contact?.wallets[1]?.address).toEqual(
    wallet2.data?.createWallet.address,
  );
  expect(queryResult.data?.contact?.wallets[1]?.chainIds).toEqual(
    wallet2.data?.createWallet.chainIds,
  );
});

it("manager creates external organization contact", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org.id,
    role: "MANAGER",
    userStatus: "ACTIVE",
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const contactInfo = generateOrganizationContactInfo();
  const result = await buildContact({
    contactType: ContactType.External,
    organizationContactInput: contactInfo,
    organizationId: org.id,
  });

  if (result.data?.createContact.__typename !== "ExternalContact") {
    throw new Error("Expected ExternalContact");
  }
  expect(result.data?.createContact).toBeDefined();
  expect(result.data?.createContact.firstName).toEqual(
    contactInfo.contactPersonFirstName,
  );
  expect(result.data?.createContact.lastName).toEqual(
    contactInfo.contactPersonLastName,
  );
  expect(result.data?.createContact.email).toEqual(
    contactInfo.contactPersonEmail,
  );
  expect(result.data?.createContact.orgAddress).toEqual(contactInfo.orgAddress);
  expect(result.data?.createContact.orgName).toEqual(contactInfo.orgName);
});

it("user unable to create another contact", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org.id,
    role: "USER",
    userStatus: "ACTIVE",
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const contactInfo = generateIndividualContactInfo();
  const result = await buildContact({
    contactType: ContactType.Internal,
    individualContactInput: contactInfo,
    organizationId: org.id,
  });

  expect(result.data?.createContact).toBeUndefined();
  expect(result.errors).toBeDefined();
});

const GET_CONTACT_DOC = graphql(`
  query GetContact($input: ContactId!) {
    contact(id: $input) {
      __typename
      contactId
      email
      firstName
      lastName
      orgAddress
      orgName
      createdAt

      ... on InternalContact {
        user {
          id
          email
        }
        wallets {
          walletId
          name
          address
          chainIds
        }
      }

      ... on ExternalContact {
        wallets {
          walletId
          name
          address
          chainIds
        }
      }
    }
  }
`);
