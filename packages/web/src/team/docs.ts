import { graphql } from "../gql/index.ts";

export const MEMBER_DOC = graphql(`
  query Member($organizationId: OrganizationId!, $userId: UserId!) {
    member(organizationId: $organizationId, userId: $userId) {
      role {
        name
      }
      user {
        id
        firstName
        lastName
        email
      }
      joinedAt
      status
    }
  }
`);
