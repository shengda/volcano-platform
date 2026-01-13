import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUser } from "../../user/tests/buildUser";
import { buildOrg, buildUserToOrg } from "./buildOrg";
import { setConfig } from "@fountain/drizzle/src/config";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns member by org and user id", async () => {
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
    document: QUERY_MEMBER_DOC,
    variables: { organizationId: org.id, userId: user.id },
  });

  assertSingleValue(result);
  expect(result.data?.member).toBeDefined();
  expect(result.data?.member.role.name).toEqual("ADMIN");
  expect(result.data?.member.user.id).toEqual(user.id);
  expect(result.data?.member.joinedAt).toBeDefined();
});

it("throws error if user does not share org", async () => {
  const user0 = await buildUser();
  const user1 = await buildUser();
  const org = await buildOrg();
  await buildUserToOrg({
    userId: user1.id,
    organizationId: org.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user0.email);

  const result = await executor({
    document: QUERY_MEMBER_DOC,
    variables: { organizationId: org.id, userId: user1.id },
  });

  assertSingleValue(result);
  expect(result.errors).toBeDefined();
  expect(result.data).toBeNull();
});

const QUERY_MEMBER_DOC = graphql(`
  query Member($organizationId: OrganizationId!, $userId: UserId!) {
    member(organizationId: $organizationId, userId: $userId) {
      role {
        name
      }
      user {
        id
      }
      joinedAt
    }
  }
`);
