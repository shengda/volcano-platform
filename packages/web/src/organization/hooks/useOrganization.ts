import { useAuth } from "../../auth";
import { graphql } from "../../gql";
import { OrganizationDataQuery } from "../../gql/generated/graphql";
import { useQuery } from "@apollo/client";
import { useParams } from "react-router-dom";

export const useOrganization = () => {
  const { isFountainAuthenticated } = useAuth();
  const { orgId } = useParams();
  const { data, ...rest } = useQuery(ORGANIZATION_DOC, {
    variables: { input: orgId ?? "" },
    skip: !orgId || !isFountainAuthenticated,
  });

  return {
    orgId: data?.organization.id,
    orgName: data?.organization.name,
    members: data?.organization.members,
    data,
    ...rest,
  };
};

export type OrganizationMember = Exclude<
  OrganizationDataQuery["organization"]["members"],
  undefined | null
>[number];

// TODO: use fragments instead. current codegen setup somehow doesnt work with fragments
export const ORGANIZATION_DOC = graphql(`
  query OrganizationData($input: OrganizationId!) {
    organization(id: $input) {
      name
      id
      members {
        user {
          id
          email
          firstName
          lastName
        }
        role {
          name
          permissions {
            permission
          }
        }
        status
      }
    }
  }
`);
