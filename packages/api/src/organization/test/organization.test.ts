import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { ContactType } from "../../../test/graphql/generated/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildSafe } from "../../safe/tests/buildSafe";
import { buildUser } from "../../user/tests/buildUser";
import {
  buildContact,
  generateIndividualContactInfo,
} from "../../wallet/tests/buildContact";
import {
  buildWallet,
  generateWalletInsert,
} from "../../wallet/tests/buildWallet";
import { buildOrg, buildUserToOrg, generateOrgInsert } from "./buildOrg";
import { SafeId } from "@fountain/drizzle";
import { setConfig } from "@fountain/drizzle/src/config";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns org by id", async () => {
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

  const result = await executor({
    document: QUERY_ORG_DOC,
    variables: { input: org.id },
  });

  assertSingleValue(result);
  expect(result.data?.organization).toBeDefined();
  expect(result.data?.organization?.name).toEqual(org.name);
});

it("throws error if user is not part of org", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const result = await executor({
    document: QUERY_ORG_DOC,
    variables: { input: org.id },
  });

  assertSingleValue(result);
  expect(result.errors).toBeDefined();
  expect(result.data).toBeNull();
});

/**
 * Set up a wallet for a org wallet test
 */
const setUpWallet = async (
  user: Awaited<ReturnType<typeof buildUser>>,
  org: Awaited<ReturnType<typeof buildOrg>>,
) => {
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const contactInfo = generateIndividualContactInfo();
  const contact = await buildContact({
    contactType: ContactType.External,
    individualContactInput: contactInfo,
    organizationId: org.id,
  });

  if (!contact.data) {
    throw new Error("Failed to build contact");
  }

  const walletInsert = generateWalletInsert();
  await buildWallet({
    name: walletInsert.name,
    address: walletInsert.address,
    organizationId: org.id,
    contactId: contact.data.createContact.contactId,
    chainIds: [ChainId.ANY_CHAIN_ID],
  });
  return walletInsert;
};

it("request specific wallet address for user and org", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  const walletInsert = await setUpWallet(user, org);
  // setup another wallet as well
  await setUpWallet(user, org);

  const result = await executor({
    document: QUERY_ORGS_WALLET,
    // provide the address specifically that we want to get back
    variables: { input: org.id, addressInput: [walletInsert.address] },
  });

  assertSingleValue(result);

  expect(result.data?.organization).toBeDefined();
  expect(
    result.data?.organization?.wallets
      ?.filter((wallet) => !!wallet)
      .map((wallet) => wallet!.address),
  ).toEqual([walletInsert.address]);
});

it("org wallets query expects at least one address", async () => {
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

  const executed = await executor({
    document: QUERY_ORGS_WALLET,
    variables: { input: org.id, addressInput: [] },
  });
  assertSingleValue(executed);
  expect(executed.errors?.length).equal(1);
  // there is an error and our wallets are null
  expect(executed.data?.organization.wallets).toBeNull();
});

it("returns all wallets if none provided", async () => {
  const user = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  const walletInsert = await setUpWallet(user, org);

  const result = await executor({
    document: QUERY_ORGS_WALLET,
    // dont provide any input to addressInput here
    variables: { input: org.id, addressInput: undefined },
  });

  assertSingleValue(result);

  expect(result.data?.organization).toBeDefined();
  expect(
    result.data?.organization?.wallets
      ?.filter((wallet) => !!wallet)
      .map((wallet) => wallet!.address),
  ).toEqual([walletInsert.address]);
});

it("creates new org for logged in user", async () => {
  const user = await buildUser();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const org = await generateOrgInsert();

  const result = await executor({
    document: CREATE_ORG_DOC,
    variables: { name: org.name },
  });

  assertSingleValue(result);
  expect(result.data?.createOrganization).toBeDefined();
  expect(result.data?.createOrganization.name).toEqual(org.name);
  expect(result.data?.createOrganization.members?.at(0)?.user.email).toEqual(
    user.email,
  );
  expect(
    result.data?.createOrganization.members?.at(0)?.user.firstName,
  ).toEqual(user.firstName);
});

it("test safes basic", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });

  // create two safes
  const expectedSafeIds: SafeId[] = [];
  for (let i = 0; i < 2; i++) {
    const tempSafe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);
    expectedSafeIds.push(tempSafe.id);
  }

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const executed = await executor({
    document: QUERY_ORGS_SAFE,
    variables: { input: org.id },
  });

  assertSingleValue(executed);

  const returnedSafeIds = executed.data?.organization?.safes
    ?.filter((safe) => !!safe)
    .map((safe) => safe!.safeId);

  expect(
    expectedSafeIds.every((safeId) => returnedSafeIds?.includes(safeId)),
  ).equal(true);
  expect(returnedSafeIds?.length).equal(expectedSafeIds.length);
});

it("test safes chainId", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });

  // create two safes
  // one for sepolia
  const sepoliaSafe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);
  const expectedSafeIds = [sepoliaSafe.id];
  // one for goerli
  await buildSafe(org.id, ChainId.ETH_GOERLI);

  setConfig("auth.impersonate.enabled", true);

  setConfig("auth.impersonate.email", user.email);

  const executed = await executor({
    document: QUERY_ORGS_SAFE,
    // @ts-expect-error chainId is not serializable as a bigint here
    variables: { input: org.id, chainId: ChainId.ETH_SEPOLIA.toString() },
  });

  assertSingleValue(executed);

  const returnedSafeIds = executed.data?.organization?.safes
    ?.filter((safe) => !!safe)
    .map((safe) => safe!.safeId);

  expect(
    expectedSafeIds.every((safeId) => returnedSafeIds?.includes(safeId)),
  ).equal(true);
  expect(returnedSafeIds?.length).equal(expectedSafeIds.length);
});

it("test users basic", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const executed = await executor({
    document: QUERY_ORGS_USERS,
    variables: { input: org.id },
  });

  assertSingleValue(executed);

  const returnedUserEmails = executed.data?.organization?.users
    ?.filter((user) => !!user)
    .map((user) => user!.email);
  expect(returnedUserEmails?.length).equal(1);
  expect(returnedUserEmails?.[0]).equal(user.email);
});

it("test users multiple basic", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const { user: userTwo } = await buildUserInOrg({
    role: "ADMIN",
    partialOrg: { id: org.id },
  });
  const expectedUserEmails = [user, userTwo].map((user) => user.email);

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const executed = await executor({
    document: QUERY_ORGS_USERS,
    variables: { input: org.id },
  });

  assertSingleValue(executed);

  const returnedUserEmails = executed.data?.organization?.users
    ?.filter((user) => !!user)
    .map((user) => user!.email);
  expect(
    expectedUserEmails.every(
      (userEmail) => returnedUserEmails?.includes(userEmail),
    ),
  ).equal(true);
  expect(returnedUserEmails?.length).equal(expectedUserEmails.length);
});

it("test users by email basic", async () => {
  // create two users
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  await buildUserInOrg({
    role: "ADMIN",
    partialOrg: { id: org.id },
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const executed = await executor({
    document: QUERY_ORGS_USERS,
    variables: { input: org.id, emailsInput: [user.email] },
  });

  assertSingleValue(executed);

  const returnedUserEmails = executed.data?.organization?.users
    ?.filter((user) => !!user)
    .map((user) => user!.email);

  expect(returnedUserEmails?.length).equal(1);
  expect(returnedUserEmails?.[0]).equal(user.email);
});

it("returns list of orgs and roles of logged in user", async () => {
  const user = await buildUser();
  const org0 = await buildOrg();
  const org1 = await buildOrg();
  await buildUserToOrg({
    userId: user.id,
    organizationId: org0.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });
  await buildUserToOrg({
    userId: user.id,
    organizationId: org1.id,
    role: "MANAGER",
    userStatus: "ACTIVE",
  });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const result = await executor({
    document: QUERY_USER_ORGS_DOC,
  });

  assertSingleValue(result);
  expect(result.data?.userOrganizations).toBeDefined();
  expect(
    result.data?.userOrganizations.at(0)?.members?.at(0)?.role.name,
  ).toEqual("ADMIN");
  expect(result.data?.userOrganizations.at(0)?.name).toEqual(org0.name);
  expect(
    result.data?.userOrganizations.at(1)?.members?.at(0)?.role.name,
  ).toEqual("MANAGER");
  expect(result.data?.userOrganizations.at(1)?.name).toEqual(org1.name);
});

const QUERY_ORG_DOC = graphql(`
  query Organization($input: OrganizationId!) {
    organization(id: $input) {
      name
    }
  }
`);

const CREATE_ORG_DOC = graphql(`
  mutation CreateOrganization($name: String!) {
    createOrganization(name: $name) {
      name
      members {
        user {
          email
          firstName
        }
        role {
          name
        }
      }
    }
  }
`);

const QUERY_USER_ORGS_DOC = graphql(`
  query UserOrganizations {
    userOrganizations {
      name
      members {
        user {
          email
          firstName
        }
        joinedAt
        role {
          name
        }
      }
    }
  }
`);

const QUERY_ORGS_WALLET = graphql(`
  query OrganizationWallets(
    $input: OrganizationId!
    $addressInput: [Address!]
  ) {
    organization(id: $input) {
      name
      wallets(addresses: $addressInput) {
        name
        address
      }
    }
  }
`);

const QUERY_ORGS_SAFE = graphql(`
  query OrganizationSafes($input: OrganizationId!, $chainId: ChainId) {
    organization(id: $input) {
      name
      safes(chainId: $chainId) {
        safeId
      }
    }
  }
`);

const QUERY_ORGS_USERS = graphql(`
  query OrganizationUsers($input: OrganizationId!, $emailsInput: [Email!]) {
    organization(id: $input) {
      name
      users(emails: $emailsInput) {
        email
      }
    }
  }
`);
