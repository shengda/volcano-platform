import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { setConfig } from "@fountain/drizzle/src/config";
import { OrganizationId } from "@fountain/drizzle/src/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { randomAddress } from "@fountain/solidity";
import { describe, beforeAll, expect, it } from "vitest";

const executor = buildYogaExecutor();

let CUSTOM_ABI!: {
  chainId: ChainId;
  contractAddress: Address;
  organizationId: OrganizationId;
  abi: string;
  name: string;
};

describe("custom abi", () => {
  beforeAll(async () => {
    const { user, org } = await buildUserInOrg({ role: "ADMIN" });

    setConfig("auth.impersonate.enabled", true);
    setConfig("auth.impersonate.email", user.email);

    CUSTOM_ABI = {
      chainId: ChainId.ofIntOrThrow(1n),
      contractAddress: Address.ofStringOrThrow(randomAddress()),
      organizationId: org.id,
      abi: '[{"name":"f","type":"function","inputs":[{"name":"a","type":"uint256"}],"outputs":[]}]',
      name: "Test",
    };
  });

  it("should be created", async () => {
    const result = await executor({
      document: CREATE_CUSTOM_ABI,
      variables: {
        input: CUSTOM_ABI,
      },
    });

    assertSingleValue(result);
    expect(result.data?.createCustomAbi).toBeDefined();
    expect(result.data?.createCustomAbi.contractAddress).toEqual(
      CUSTOM_ABI.contractAddress,
    );
    expect(result.data?.createCustomAbi.abi).toEqual(CUSTOM_ABI.abi);
    expect(result.data?.createCustomAbi.name).toEqual(CUSTOM_ABI.name);
    expect(result.data?.createCustomAbi.chainId).toEqual("1");
  });

  it("should be fetched", async () => {
    const result = await executor({
      document: GET_CUSTOM_ABIS,
      variables: {
        chainId: CUSTOM_ABI.chainId,
        organizationId: CUSTOM_ABI.organizationId,
      },
    });

    assertSingleValue(result);
    expect(result.data?.customAbis).toBeDefined();
    expect(result.data?.customAbis.length).toEqual(1);
    expect(result.data?.customAbis[0]?.contractAddress).toEqual(
      CUSTOM_ABI.contractAddress,
    );
    expect(result.data?.customAbis[0]?.abi).toEqual(CUSTOM_ABI.abi);
    expect(result.data?.customAbis[0]?.name).toEqual(CUSTOM_ABI.name);
    expect(result.data?.customAbis[0]?.chainId).toEqual("1");
  });
});

const CREATE_CUSTOM_ABI = graphql(`
  mutation CreateCustomAbi($input: CreateCustomAbiInput!) {
    createCustomAbi(input: $input) {
      abi
      name
      chainId
      contractAddress
    }
  }
`);

const GET_CUSTOM_ABIS = graphql(`
  query CustomAbis($chainId: ChainId!, $organizationId: OrganizationId!) {
    customAbis(chainId: $chainId, organizationId: $organizationId) {
      abi
      chainId
      contractAddress
      name
    }
  }
`);
