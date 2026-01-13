import { assertSingleValue, buildYogaExecutor } from "../../../test/graphql";
import { RoleType } from "../../../test/graphql/generated/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { INVITE_USER_DOC, buildInvitation } from "./buildInvitation";
import { generateInviteUserInput } from "./generateInviteUserInput";
import { setConfig } from "@fountain/drizzle/src/config";
import { sentEmails } from "@fountain/drizzle/src/email/inMemoryEmailService";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("creates an invitation successfully", async () => {
  const { invitedUser, org, result, createdByUser } = await buildInvitation();

  assertSingleValue(result);

  expect(sentEmails.length).toBeGreaterThan(0);
  const didEmailGoThrough = sentEmails.find(
    (sentEmail) => sentEmail.to === invitedUser.email,
  );
  expect(didEmailGoThrough).toBeDefined();

  const actualInvitedUser = result.data?.inviteUsers[0];

  expect(actualInvitedUser?.email).toBe(invitedUser.email);
  expect(actualInvitedUser?.firstName).toBe(invitedUser.firstName);
  expect(actualInvitedUser?.lastName).toBe(invitedUser.lastName);
  expect(actualInvitedUser?.invitedByUser.id).toBe(createdByUser.id);
  expect(actualInvitedUser?.organization.id).toBe(org.id);
  expect(actualInvitedUser?.expiry > new Date()).toBeTruthy;
});

it("errors when a non admin attempts to invite a user", async () => {
  const org = await buildOrg();
  const user = await buildUser();
  await buildUserToOrg({
    role: "USER",
    userId: user.id,
    organizationId: org.id,
    userStatus: "ACTIVE",
  });

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const userInput = generateInviteUserInput(RoleType.User);

  const result = await executor({
    document: INVITE_USER_DOC,
    variables: { input: [userInput], organizationId: org.id },
  });

  assertSingleValue(result);

  expect(result.errors).toBeDefined();
  expect(result.errors?.length).toBe(1);
});
