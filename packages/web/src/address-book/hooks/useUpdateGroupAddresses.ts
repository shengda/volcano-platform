import { graphql } from "../../gql";
import { AddWalletsToGroupInput } from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useOrganization } from "../../organization";
import { useMutation } from "@apollo/client";
import { useCallback } from "react";
import { toast } from "sonner";

export function useUpdateGroupAddresses() {
  const { orgId } = useOrganization();
  const { invalidateWalletGroups } = useInvalidateQueries();

  const [updateGroupAddressesFunc, createWalletState] = useMutation(
    UPDATE_GROUP_ADDRESSES_DOC,
    {
      onCompleted: () => invalidateWalletGroups(),
    },
  );

  const updateGroupAddresses = useCallback(
    async (input: Omit<AddWalletsToGroupInput, "organizationId">) => {
      try {
        if (!orgId) throw new Error("Organization ID is required");
        const result = await updateGroupAddressesFunc({
          variables: { input: { ...input, organizationId: orgId } },
        });

        if (result.errors || !result.data) {
          toast.error(`Failed to update address group`);
          return null;
        }

        return result.data;
      } catch (error) {
        toast.error("Failed to address group. Please try again.");
        return null;
      }
    },
    [updateGroupAddressesFunc, orgId],
  );

  return { ...createWalletState, updateGroupAddresses };
}

const UPDATE_GROUP_ADDRESSES_DOC = graphql(`
  mutation UpdateGroupAddresses($input: AddWalletsToGroupInput!) {
    addWalletsToGroup(input: $input)
  }
`);
