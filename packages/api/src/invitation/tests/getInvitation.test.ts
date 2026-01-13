import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildInvitation } from "./buildInvitation";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("successfully retrieves an invitation", async () => {
  const { invitedUser, org, result, createdByUser } = await buildInvitation();

  assertSingleValue(result);

  const document = graphql(`
    query GetInvitation($id: InvitationId!) {
      invitation(id: $id) {
        id
        firstName
        lastName
        email
        invitedByUser {
          id
        }
        organization {
          id
        }
        expiry
        status
        role {
          name
        }
        createdAt
        updatedAt
      }
    }
  `);
  const getInvitationResult = await executor({
    document,
    variables: { id: result.data!.inviteUsers[0]!.id },
  });

  assertSingleValue(getInvitationResult);

  const retrievedInvitation = getInvitationResult.data?.invitation;
  expect(retrievedInvitation).toBeDefined();
  expect(retrievedInvitation!.invitedByUser.id).toBe(createdByUser.id);
  expect(retrievedInvitation!.email).toBe(invitedUser.email);
  expect(retrievedInvitation!.firstName).toBe(invitedUser.firstName);
  expect(retrievedInvitation!.lastName).toBe(invitedUser.lastName);
  expect(retrievedInvitation!.organization.id).toBe(org.id);
  expect(retrievedInvitation!.role.name).toBe(invitedUser.role);
});
