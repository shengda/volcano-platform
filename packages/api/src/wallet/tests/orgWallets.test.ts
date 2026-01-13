import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { buildWallet } from "./buildWallet";
import { faker } from "@faker-js/faker";
import { setConfig } from "@fountain/drizzle/src/config";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { describe, expect, it } from "vitest";

const executor = buildYogaExecutor();

const orgWalletsQuery = graphql(`
  query OrgWallets($input: OrgWalletsInput!) {
    orgWallets(input: $input) {
      __typename
      name
      address
    }
  }
`);

describe("orgWallets", () => {
  it("returns empty array when no wallets exist in org", async () => {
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

    // run query
    const result = await executor({
      document: orgWalletsQuery,
      variables: {
        input: {
          organizationId: org.id,
        },
      },
    });

    // expect empty array
    assertSingleValue(result);
    expect(result.data).toBeDefined();
    expect(result.data?.orgWallets ?? []).toHaveLength(0);
  });

  it("returns all wallets in org", async () => {
    const { user, org, contact } = await buildUserInOrg({ role: "ADMIN" });
    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    const wallet1 = await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 1",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ETH_MAINNET],
    });
    const wallet2 = await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 2",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ETH_MAINNET, ChainId.ETH_SEPOLIA],
    });
    const wallets = [wallet1, wallet2];

    // run query
    const result = await executor({
      document: orgWalletsQuery,
      variables: {
        input: {
          organizationId: org.id,
        },
      },
    });

    // expect all wallets
    assertSingleValue(result);
    expect(result.data).toBeDefined();
    expect(result.data?.orgWallets).toBeDefined();

    const resultWallets = result.data?.orgWallets;
    expect(resultWallets).toHaveLength(2);

    expect(resultWallets?.map((x) => x.address)).toEqual(
      wallets.map((x) => x.data?.createWallet.address),
    );
  });

  it("returns no wallets when addresses field is empty", async () => {
    const { user, org, contact } = await buildUserInOrg({ role: "ADMIN" });
    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 1",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ANY_CHAIN_ID],
    });
    await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 2",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ANY_CHAIN_ID],
    });

    // run query
    const result = await executor({
      document: orgWalletsQuery,
      variables: {
        input: {
          organizationId: org.id,
          addresses: [],
        },
      },
    });

    // expect no wallets (empty array)
    assertSingleValue(result);
    expect(result.data ?? undefined).toBeUndefined();
    expect(result.errors).toBeDefined();
    expect(result.errors).toHaveLength(1);

    const error = result.errors?.[0];
    expect(error?.message).toMatch(/Unexpected error/);
  });

  it("returns matching wallets in org", async () => {
    const { user, org, contact } = await buildUserInOrg({ role: "ADMIN" });
    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 1",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ANY_CHAIN_ID],
    });
    const wallet2 = await buildWallet({
      contactId: contact.id,
      organizationId: org.id,
      name: "Test Wallet 2",
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainIds: [ChainId.ANY_CHAIN_ID],
    });

    // run query
    const result = await executor({
      document: orgWalletsQuery,
      variables: {
        input: {
          organizationId: org.id,
          addresses: [
            Address.ofStringOrThrow(wallet2.data?.createWallet.address ?? ""),
          ],
        },
      },
    });

    // expect wallet2 in resulting array
    assertSingleValue(result);
    expect(result.data).toBeDefined();
    expect(result.data?.orgWallets).toBeDefined();

    const resultWallets = result.data?.orgWallets;
    expect(resultWallets).toHaveLength(1);

    const firstResultWallet = resultWallets?.[0];
    expect(firstResultWallet).toBeDefined();
    expect(firstResultWallet?.address).toEqual(
      wallet2.data?.createWallet.address,
    );
  });
});
