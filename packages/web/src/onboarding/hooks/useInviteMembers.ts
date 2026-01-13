import { RoleType } from "../../gql/generated/graphql.ts";
import { graphql } from "../../gql/index.ts";
import { useMutation } from "@apollo/client";
import { Email } from "@fountain/common/src/Email.ts";
import { useCallback } from "react";
import { toast } from "sonner";

const INVITE_USERS_MUTATION = graphql(`
  mutation InviteUsers(
    $input: [InviteUserInput!]!
    $organizationId: OrganizationId!
  ) {
    inviteUsers(input: $input, organizationId: $organizationId) {
      email
    }
  }
`);

export const useInviteMembers = () => {
  const [inviteMembers, { ...rest }] = useMutation(INVITE_USERS_MUTATION);

  const inviteUsers = useCallback(
    async ({
      fieldValues,
      organizationId,
    }: Readonly<{
      fieldValues: ReadonlyArray<{
        memberEmail: string;
        permissionLevel: string;
      }>;
      organizationId: string;
    }>) => {
      const userInput = fieldValues.map((member) => ({
        firstName: "",
        lastName: "",
        email: Email.ofStringOrThrow(member.memberEmail),
        role: member.permissionLevel as RoleType,
      }));
      try {
        const m = await inviteMembers({
          variables: {
            input: userInput,
            organizationId: organizationId,
          },
        });

        if (m.errors) {
          toast.error("Error inviting members");
          return;
        }

        toast.success("Members invited successfully");
      } catch (e) {
        toast.error("Error inviting members");
      }
    },
    [inviteMembers],
  );

  return {
    inviteUsers,
    ...rest,
  };
};
