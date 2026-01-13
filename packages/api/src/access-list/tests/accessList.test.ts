import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUser } from "../../user/tests/buildUser";
import { buildAccessList } from "./buildAccessList";
import { Email } from "@fountain/common/src/Email";
import { setConfig } from "@fountain/drizzle/src/config";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("update and query emails on access list successfully", async () => {
  // add email to access list
  const accessUser = {
    email: Email.ofStringOrThrow("test@noproblemo.com"),
    firstName: "Test",
    lastName: "User",
  };

  const access = await buildAccessList(accessUser);
  expect(access?.data).toBeDefined();
  expect(access?.data?.grantAccess.email).toBe(accessUser.email);
  expect(access?.data?.grantAccess.firstName).toBe(accessUser.firstName);
  expect(access?.data?.grantAccess.lastName).toBe(accessUser.lastName);

  // query email access as user
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", accessUser.email);

  const queryResult = await executor({
    document: queryEmailAccessDoc,
    variables: {
      email: accessUser.email,
    },
  });

  assertSingleValue(queryResult);
  const queryAccess = queryResult.data?.emailAccess;
  expect(queryAccess).toBeDefined();
  expect(queryAccess?.email).toBe(accessUser.email);
  expect(queryAccess?.firstName).toBe(accessUser.firstName);
  expect(queryAccess?.lastName).toBe(accessUser.lastName);

  // add another email to access list
  const accessUser2 = {
    email: Email.ofStringOrThrow("test2@noproblemo.com"),
    firstName: "Test2",
    lastName: "User2",
  };

  const access2 = await buildAccessList(accessUser2);
  expect(access2?.data).toBeDefined();
  expect(access2?.data?.grantAccess.email).toBe(accessUser2.email);
  expect(access2?.data?.grantAccess.firstName).toBe(accessUser2.firstName);
  expect(access2?.data?.grantAccess.lastName).toBe(accessUser2.lastName);

  // query access list as editor
  setConfig("auth.impersonate.email", "test@fountainplatform.com");
  const accessList = await executor({
    document: queryAccessListDoc,
  });
  assertSingleValue(accessList);

  expect(accessList?.data?.accessList).toBeDefined();
  expect(
    accessList?.data?.accessList.find(
      (access) => access.email === accessUser.email,
    ),
  ).toBeTruthy();
  expect(
    accessList?.data?.accessList.find(
      (access) => access.email === accessUser2.email,
    ),
  ).toBeTruthy();
});

it("errors if signed in email is not in access list", async () => {
  const user = await buildUser();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const queryResult = await executor({
    document: queryEmailAccessDoc,
  });
  assertSingleValue(queryResult);

  expect(queryResult.errors).toBeDefined();
  expect(queryResult.data).toBeFalsy();
});

it("errors if non-editor attempts to add email to access list", async () => {
  const user = await buildUser();
  const access = await buildAccessList({}, user.email);

  expect(access.errors).toBeDefined();
  expect(access.data).toBeFalsy();
});

it("errors if non-editor attempts to query access list", async () => {
  const user = await buildUser();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const accessList = await executor({
    document: queryAccessListDoc,
  });
  assertSingleValue(accessList);

  expect(accessList.errors).toBeDefined();
  expect(accessList.data).toBeFalsy();
});

const queryEmailAccessDoc = graphql(`
  query EmailAccess($email: Email!) {
    emailAccess(email: $email) {
      email
      firstName
      lastName
      createdAt
    }
  }
`);

const queryAccessListDoc = graphql(`
  query AccessList {
    accessList {
      email
      firstName
      lastName
    }
  }
`);
