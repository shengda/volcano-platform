import { GetOrgContactsQuery } from "../../gql/generated/graphql";
import { useOrganization } from "../../organization";
import { gql, useQuery, WatchQueryFetchPolicy } from "@apollo/client";

/**
 * `useOrganizationContacts` is a hook that fetches the contacts for the current organization.
 */
export function useOrganizationContacts(fetchPolicy?: WatchQueryFetchPolicy) {
  const { orgId } = useOrganization();
  const { data, ...rest } = useQuery<GetOrgContactsQuery>(CONTACTS_DOC, {
    variables: { organizationId: orgId ?? "" },
    skip: !orgId,

    fetchPolicy: fetchPolicy,
  });

  return {
    contacts: data?.contacts ?? [],
    ...rest,
  };
}

export type OrgContact = GetOrgContactsQuery["contacts"][number];
export const CONTACTS_DOC = gql`
  query GetOrgContacts($organizationId: OrganizationId!) {
    contacts(organizationId: $organizationId) {
      __typename
      contactId
      firstName
      lastName
      email
      orgName
    }
  }
`;
