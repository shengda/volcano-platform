import { GetWalletQuery } from "../../gql/generated/graphql";
import { gql, useQuery } from "@apollo/client";

export function useGetWallet(walletId: string | undefined) {
  const { data, ...rest } = useQuery<GetWalletQuery>(GET_WALLET_DOC, {
    variables: { id: walletId ?? "" },
    skip: !walletId,
  });

  return {
    wallet: data?.wallet,
    ...rest,
  };
}

const GET_WALLET_DOC = gql`
  query GetWallet($id: WalletId!) {
    wallet(id: $id) {
      walletId
      name
      address
      chainIds
      ... on InternalWallet {
        contact {
          contactId
          firstName
          lastName
        }
      }
      ... on ExternalWallet {
        contact {
          contactId
          firstName
          lastName
        }
      }
    }
  }
`;
