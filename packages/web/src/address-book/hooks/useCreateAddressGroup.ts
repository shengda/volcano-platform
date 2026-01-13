import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useOrganization } from "../../organization";
import { useMutation } from "@apollo/client";
import { useCallback } from "react";
import { toast } from "sonner";

export function useCreateAddressGroup() {
  const { invalidateWalletGroups } = useInvalidateQueries();

  const [createContactFunc] = useMutation(CREATE_WALLET_GROUP, {
    onCompleted: () => {
      invalidateWalletGroups();
    },
  });
  const { orgId } = useOrganization();

  return useCallback(
    async ({ name, addressIds }: { name: string; addressIds: string[] }) => {
      const result = await createContactFunc({
        variables: {
          input: {
            name,
            organizationId: orgId ?? "",
            walletIds: addressIds,
          },
        },
      });

      if (result.errors || !result.data) {
        toast.error("There was an error creating the wallet group");
        return;
      }

      return result.data.createWalletGroup;
    },
    [orgId, createContactFunc],
  );
}

const CREATE_WALLET_GROUP = graphql(`
  mutation CreateWalletGroup($input: CreateWalletGroupInput!) {
    createWalletGroup(input: $input)
  }
`);
