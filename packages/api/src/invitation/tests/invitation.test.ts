import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { InviteAcceptInput } from "../../../test/graphql/generated/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { buildInvitation } from "./buildInvitation";
import { setConfig } from "@fountain/drizzle/src/config";
import { getOrgUsers } from "@fountain/drizzle/src/organization/database/getOrg";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("creates and accepts an invitation for a user that does not exist and updates their name", async () => {
  const { invitedUser, result, org } = await buildInvitation();

  assertSingleValue(result);

  const document = graphql(`
    mutation AcceptInvite($input: InviteAcceptInput!) {
      acceptInvite(input: $input) {
        id
        firstName
        lastName
        email
        createdAt
      }
    }
  `);

  const input: InviteAcceptInput = {
    firstName: "NewName",
    lastName: "NewLastName",
    id: result.data!.inviteUsers[0]!.id,
  };

  // Set the new user as the one who is accepting the invite (the invited user)
  setConfig("auth.impersonate.email", invitedUser.email);

  const acceptInviteResult = await executor({
    document,
    variables: { input: input },
  });
  assertSingleValue(acceptInviteResult);
  const userId = acceptInviteResult.data?.acceptInvite.id;
  expect(userId).toBeDefined();
  expect(acceptInviteResult.data?.acceptInvite.email).toBe(invitedUser.email);
  // The newly defined first name and last name should be prioritized over the previous ones
  expect(acceptInviteResult.data?.acceptInvite.firstName).toBe(input.firstName);
  expect(acceptInviteResult.data?.acceptInvite.lastName).toBe(input.lastName);

  const allOrganizationsForUser = (await getOrgUsers(org.id)).find(
    (user) => user.userId === userId,
  );
  expect(allOrganizationsForUser).toBeDefined();
});

it("creates and accepts an invitation for a user that does not exist and does not update their name", async () => {
  const { invitedUser, result, org } = await buildInvitation();

  assertSingleValue(result);

  const document = graphql(`
    mutation AcceptInvite($input: InviteAcceptInput!) {
      acceptInvite(input: $input) {
        id
        firstName
        lastName
        email
        createdAt
      }
    }
  `);

  const input: InviteAcceptInput = {
    id: result.data!.inviteUsers[0]!.id,
  };

  // Set the new user as the one who is accepting the invite (the invited user)
  setConfig("auth.impersonate.email", invitedUser.email);

  const acceptInviteResult = await executor({
    document,
    variables: { input: input },
  });
  assertSingleValue(acceptInviteResult);
  const userId = acceptInviteResult.data?.acceptInvite.id;
  expect(userId).toBeDefined();
  expect(acceptInviteResult.data?.acceptInvite.email).toBe(invitedUser.email);
  // The newly defined first name and last name should be prioritized over the previous ones
  expect(acceptInviteResult.data?.acceptInvite.firstName).toBe(
    invitedUser.firstName,
  );
  expect(acceptInviteResult.data?.acceptInvite.lastName).toBe(
    invitedUser.lastName,
  );

  const allOrganizationsForUser = (await getOrgUsers(org.id)).find(
    (user) => user.userId === userId,
  );
  expect(allOrganizationsForUser).toBeDefined();
});

it("creates and accepts an invitation for a user that already belongs to a different organization", async () => {
  const { invitedUser, result, org } = await buildInvitation();

  // We are creating a brand new org, and seeding into the DB that the invitedUser from above already belongs to
  // that org and exists in the DB.
  const org1 = await buildOrg();
  const user = await buildUser({
    email: invitedUser.email,
    firstName: invitedUser.firstName,
    lastName: invitedUser.lastName,
  });
  await buildUserToOrg({
    userId: user.id,
    organizationId: org1.id,
    role: "ADMIN",
    userStatus: "ACTIVE",
  });

  assertSingleValue(result);

  const document = graphql(`
    mutation AcceptInvite($input: InviteAcceptInput!) {
      acceptInvite(input: $input) {
        id
        firstName
        lastName
        email
        createdAt
      }
    }
  `);

  const input: InviteAcceptInput = {
    firstName: "NewName",
    lastName: "NewLastName",
    id: result.data!.inviteUsers[0]!.id,
  };

  // Set the new user as the one who is accepting the invite (the invited user)
  setConfig("auth.impersonate.email", invitedUser.email);

  const acceptInviteResult = await executor({
    document,
    variables: { input: input },
  });
  assertSingleValue(acceptInviteResult);
  const userId = acceptInviteResult.data?.acceptInvite.id;
  expect(userId).toBeDefined();
  expect(acceptInviteResult.data?.acceptInvite.email).toBe(invitedUser.email);
  // The newly defined first name and last name should be prioritized over the previous ones
  expect(acceptInviteResult.data?.acceptInvite.firstName).toBe(input.firstName);
  expect(acceptInviteResult.data?.acceptInvite.lastName).toBe(input.lastName);

  const allOrganizationsForUser = (await getOrgUsers(org.id)).find(
    (user) => user.userId === userId,
  );
  expect(allOrganizationsForUser).toBeDefined();
});
