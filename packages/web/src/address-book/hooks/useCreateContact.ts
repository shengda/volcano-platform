import {
  CreateContactInput,
  CreateContactMutation,
  CreateWalletInput,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useCreateWallet } from "./useCreateWallet";
import { gql, useMutation } from "@apollo/client";
import { useCallback } from "react";
import { toast } from "sonner";

type WalletsInput = ReadonlyArray<Omit<CreateWalletInput, "contactId">>;
export function useCreateContact() {
  const { invalidateContacts } = useInvalidateQueries();
  const { createWallet } = useCreateWallet();
  const [createContactFunc] = useMutation<CreateContactMutation>(
    CREATE_CONTACT_DOC,
    {
      onCompleted: () => invalidateContacts(),
    },
  );

  return useCallback(
    async ({
      contact,
      wallets,
    }: {
      contact: CreateContactInput;
      wallets?: WalletsInput;
    }) => {
      try {
        const result = await createContactFunc({
          variables: { input: contact },
        });

        if (result.errors || !result.data) {
          toast.error(
            result.errors?.[0]?.message ?? "Failed to create contact",
          );
          return null;
        }

        if (wallets) {
          const contactId = result.data.createContact.contactId;
          await Promise.all(
            wallets.map((wallet) => createWallet({ ...wallet, contactId })),
          );
        }

        return result.data.createContact;
      } catch (error) {
        toast.error("Failed to create contact");
        return null;
      }
    },
    [createContactFunc, createWallet],
  );
}

const CREATE_CONTACT_DOC = gql`
  mutation CreateContact($input: CreateContactInput!) {
    createContact(input: $input) {
      __typename
      contactId
      firstName
      lastName
      email
    }
  }
`;
