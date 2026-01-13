import { graphql } from "../../gql";
import {
  CreateWalletInput,
  CreateWalletMutation,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useOrganization } from "../../organization";
import { useMutation } from "@apollo/client";
import { useCallback } from "react";
import { toast } from "sonner";

export function useCreateWallet() {
  const { orgId } = useOrganization();
  const { invalidateWallets } = useInvalidateQueries();

  const [createWalletFunc, createWalletState] =
    useMutation<CreateWalletMutation>(CREATE_WALLET_DOC, {
      onCompleted: () => {
        invalidateWallets();
      },
    });

  const createWallet = useCallback(
    async (input: Omit<CreateWalletInput, "organizationId">) => {
      try {
        const result = await createWalletFunc({
          variables: { input: { ...input, organizationId: orgId } },
        });

        if (result.errors || !result.data) {
          toast.error(
            `Failed to create wallet: ${input.name} (${input.address})`,
          );
          return null;
        }

        return result.data.createWallet;
      } catch (error) {
        toast.error("Failed to create wallet");
        return null;
      }
    },
    [createWalletFunc, orgId],
  );

  return { ...createWalletState, createWallet };
}

const CREATE_WALLET_DOC = graphql(`
  mutation CreateWallet($input: CreateWalletInput!) {
    createWallet(input: $input) {
      __typename
      walletId
      name
      address
      chainIds
      createdAt
      ... on InternalWallet {
        createdAt
        contact {
          createdAt
          contactId
          email
          firstName
          lastName
          orgName
        }
      }
      ... on ExternalWallet {
        createdAt
        contact {
          createdAt
          contactId
          email
          firstName
          lastName
          orgName
        }
      }
    }
  }
`);
