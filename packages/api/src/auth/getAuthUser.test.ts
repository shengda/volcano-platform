import { buildUser } from "../user/tests/buildUser";
import { getAuthUser } from "./getAuthUser";
import { faker } from "@faker-js/faker";
import { setConfig } from "@fountain/drizzle/src/config";
import { expect, it } from "vitest";

it("impersonates auth0 user with random email if none is specified", async () => {
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", undefined);
  const auth = await getAuthUser();
  expect(auth?.userInfo).toBeDefined();
});

it("impersonates auth0 user with specified email", async () => {
  const email = faker.internet.email();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", email);
  const auth = await getAuthUser();
  expect(auth?.userInfo).toBeDefined();
  expect(auth?.userInfo.email).toEqual(email);
});

it("uses existing user if email is specified", async () => {
  const [firstName, lastName] = ["Theodore", "Roosevelt"];
  const existingUser = await buildUser({ firstName, lastName });
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", existingUser.email);
  const auth = await getAuthUser();
  expect(auth?.userInfo).toBeDefined();
  expect(auth?.user).toBeDefined();
  expect(auth?.user?.email).toEqual(existingUser.email);
  expect(auth?.user?.firstName).toEqual(firstName);
  expect(auth?.user?.lastName).toEqual(lastName);
});
