import { gql } from "@apollo/client";

export const GET_API_KEYS_QUERY = gql(/* GraphQL */ `
  query GetApiKeys {
    apiKeys {
      id
      name
      key
      lastUsed
      createdAt
    }
  }
`);

export const CREATE_API_KEY_DOCUMENT = gql(/* GraphQL */ `
  mutation CreateApiKey($input: CreateApiKeyInput!) {
    createApiKey(input: $input) {
      id
      name
      key
      createdAt
    }
  }
`);

export const UPDATE_API_KEY_DOCUMENT = gql(/* GraphQL */ `
  mutation UpdateApiKey($input: UpdateApiKeyInput!) {
    updateApiKey(input: $input) {
      id
      name
    }
  }
`);

export const DELETE_API_KEY_DOCUMENT = gql(/* GraphQL */ `
  mutation DeleteApiKey($id: ApiKeyId!) {
    deleteApiKey(id: $id) {
      id
    }
  }
`);
