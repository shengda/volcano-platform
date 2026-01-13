import { buildYogaExecutor, graphql } from "../../../test/graphql";
import { RoleType } from "../../../test/graphql/generated/graphql";
import { buildOrg, buildUserToOrg } from "../../organization/test/buildOrg";
import { buildUser } from "../../user/tests/buildUser";
import { generateInviteUserInput } from "./generateInviteUserInput";
import { setConfig } from "@fountain/drizzle/src/config";

const executor = buildYogaExecutor();

export const buildInvitation = async () => {
  const org = await buildOrg();
  const user = await buildUser();
  await buildUserToOrg({
    role: "ADMIN",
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

  return {
    invitedUser: userInput,
    createdByUser: user,
    org: org,
    result: result,
  };
};

export const INVITE_USER_DOC = graphql(`
  mutation InviteUsers(
    $input: [InviteUserInput!]!
    $organizationId: OrganizationId!
  ) {
    inviteUsers(input: $input, organizationId: $organizationId) {
      email
      expiry
      firstName
      id
      invitedByUser {
        id
      }
      lastName
      organization {
        id
      }
      role {
        name
      }
      status
    }
  }
`);
