import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUserInOrg } from "../../../test/util/buildDbEntries";
import { buildSafe } from "./buildSafe";
import { setConfig } from "@fountain/drizzle/src/config";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns safe by id and org safes", async () => {
  const { user, org } = await buildUserInOrg({ role: "ADMIN" });
  const safe = await buildSafe(org.id, ChainId.ETH_SEPOLIA);

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const result = await executor({
    document: QUERY_SAFE_DOC,
    variables: {
      safeId: safe.id,
      organizationId: org.id,
    },
  });

  assertSingleValue(result);
  expect(result.data?.safe).toBeDefined();
  expect(result.data?.safe?.name).toEqual(safe.name);
  expect(result.data?.safe?.safeAddress).toEqual(safe.address);

  expect(result.data?.safes).toHaveLength(1);
  expect(result.data?.safes[0]?.name).toEqual(safe.name);
  expect(result.data?.safes[0]?.safeAddress).toEqual(safe.address);
});

const QUERY_SAFE_DOC = graphql(`
  query Safe($safeId: SafeId!, $organizationId: OrganizationId!) {
    safe(input: { safeId: $safeId }) {
      name
      safeAddress
    }
    safes(organizationId: $organizationId) {
      name
      safeAddress
    }
  }
`);
