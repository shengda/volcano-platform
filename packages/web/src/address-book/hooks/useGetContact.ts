import { GetContactQuery } from "../../gql/generated/graphql";
import { gql, useQuery } from "@apollo/client";

export function useGetContact(contactId: string | undefined) {
  const { data, ...rest } = useQuery<GetContactQuery>(
    CONTACTS_WITH_WALLETS_DOC,
    {
      variables: { id: contactId ?? "" },
      skip: !contactId,
    },
  );

  return {
    contact: data?.contact,
    ...rest,
  };
}

export type OrgContact = GetContactQuery["contact"];
export const CONTACTS_WITH_WALLETS_DOC = gql`
  query GetContact($id: ContactId!) {
    contact(id: $id) {
      __typename
      contactId
      firstName
      lastName
      email
      orgName

      ... on InternalContact {
        wallets {
          address
          name
          walletId
          chainIds
        }
      }
      ... on ExternalContact {
        wallets {
          address
          name
          walletId
          chainIds
        }
      }
    }
  }
`;
