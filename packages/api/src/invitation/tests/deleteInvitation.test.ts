import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { buildInvitation } from "./buildInvitation";
import { setConfig } from "@fountain/drizzle/src/config";
import { getInvitationById } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("deletes an invitation successfully", async () => {
  const { result } = await buildInvitation();

  assertSingleValue(result);

  const invitationId = result.data!.inviteUsers[0]!.id;

  const invitationBeforeDeletion = await getInvitationById(invitationId);
  expect(invitationBeforeDeletion).toBeDefined();

  const deleteResult = await executor({
    document,
    variables: { id: invitationId },
  });
  assertSingleValue(deleteResult);
  expect(deleteResult.data).toBeDefined();

  const invitationAfterDeletion = await getInvitationById(invitationId);
  expect(invitationAfterDeletion).toBeUndefined();
});

it("errors when a non-admin tries deleting an invitation", async () => {
  const { result } = await buildInvitation();

  assertSingleValue(result);

  const invitationId = result.data!.inviteUsers[0]!.id;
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

  const deleteResult = await executor({
    document,
    variables: { id: invitationId },
  });
  assertSingleValue(deleteResult);
  expect(result.errors).toBeDefined;
});

const document = graphql(`
  mutation DeleteInvite($id: InvitationId!) {
    deleteInvite(id: $id)
  }
`);
