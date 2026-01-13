import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { CreateWalletInput } from "../../../test/graphql/generated/graphql";
import { faker } from "@faker-js/faker";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export function generateWalletInsert(): Readonly<{
  name: string;
  address: Address;
  status: "ACTIVE" | "DELETED" | "PENDING" | "REJECTED";
}> {
  return {
    name: faker.finance.accountName(),
    address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
    status: "ACTIVE",
  };
}

const API = buildYogaExecutor();

export async function buildWallet(input: CreateWalletInput) {
  const walletResult = await API({
    document: CREATE_WALLET_DOC,
    variables: {
      input,
    },
  });
  assertSingleValue(walletResult);

  return walletResult;
}

const CREATE_WALLET_DOC = graphql(`
  mutation CreateWallet($input: CreateWalletInput!) {
    createWallet(input: $input) {
      __typename
      walletId
      name
      address
      createdAt
      chainIds

      ... on ExternalWallet {
        contact {
          __typename
          contactId
          firstName
          lastName
          orgName
          orgAddress
        }
      }

      ... on InternalWallet {
        contact {
          __typename
          contactId
          firstName
          lastName
          orgName
          orgAddress
          user {
            id
            email
          }
        }
      }
    }
  }
`);
