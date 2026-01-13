import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildAccessList } from "../../access-list/tests/buildAccessList";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser, generateUserInsert } from "./buildUser";
import { setConfig } from "@fountain/drizzle/src/config";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns logged in user if no id is passed", async () => {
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

  const document = graphql(`
    query User {
      user {
        firstName
        email
      }
    }
  `);

  const result = await executor({
    document,
  });

  assertSingleValue(result);
  expect(result.data?.user).toBeDefined();
  expect(result.data?.user?.email).toEqual(user.email);
  expect(result.data?.user?.firstName).toEqual(user.firstName);
});

it("returns user by id if sharing an org", async () => {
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

  const queriedUser = await buildUser();
  await buildUserToOrg({
    userId: queriedUser.id,
    organizationId: org.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  const result = await executor({
    document: QUERY_USER_DOC,
    variables: { input: queriedUser.id },
  });

  assertSingleValue(result);
  expect(result.data?.user).toBeDefined();
  expect(result.data?.user?.email).toEqual(queriedUser.email);
  expect(result.data?.user?.firstName).toEqual(queriedUser.firstName);
});

it("throws error if not sharing an org", async () => {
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

  const queriedOrg = await buildOrg();
  const queriedUser = await buildUser();
  await buildUserToOrg({
    userId: queriedUser.id,
    organizationId: queriedOrg.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  const result = await executor({
    document: QUERY_USER_DOC,
    variables: { input: queriedUser.id },
  });
  assertSingleValue(result);
  expect(result.errors).toBeDefined();
  expect(result.data?.user).toBeNull();
});

it("returns new registered user", async () => {
  const user = await generateUserInsert();
  // Add user to access list to allow registration
  await buildAccessList(user);

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const result = await executor({
    document: REGISTER_USER_DOC,
    variables: {
      input: {
        firstName: user.firstName,
        lastName: user.lastName,
      },
    },
  });

  assertSingleValue(result);
  expect(result.data?.register).toBeDefined();
  expect(result.data?.register.email).toEqual(user.email);
  expect(result.data?.register.firstName).toEqual(user.firstName);
  expect(result.data?.register.lastName).toEqual(user.lastName);
});

const QUERY_USER_DOC = graphql(`
  query UserById($input: UserId!) {
    user(id: $input) {
      firstName
      email
    }
  }
`);

const REGISTER_USER_DOC = graphql(`
  mutation Register($input: RegisterUserInput!) {
    register(input: $input) {
      firstName
      lastName
      email
    }
  }
`);
