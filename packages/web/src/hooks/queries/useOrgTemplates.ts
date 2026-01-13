import { graphql } from "../../gql";
import { FetchPolicy, useQuery } from "@apollo/client";
import { useParams } from "react-router-dom";

export const useOrgTemplates = (props?: { fetchPolicy?: FetchPolicy }) => {
  const { orgId } = useParams();
  return useQuery(ORG_TEMPLATES_DOC, {
    variables: {
      organizationId: orgId!,
    },
    skip: !orgId,

    fetchPolicy: props?.fetchPolicy,
  });
};

export const ORG_TEMPLATES_DOC = graphql(`
  query getTemplates($organizationId: OrganizationId!) {
    templates(organizationId: $organizationId) {
      ...TemplateFields
    }
  }
`);
