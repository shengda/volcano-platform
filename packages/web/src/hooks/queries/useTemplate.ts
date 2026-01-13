import { graphql } from "../../gql";
import { FetchPolicy, useQuery } from "@apollo/client";
import { useParams } from "react-router-dom";

export const useTemplate = (props?: {
  templateId: string;
  fetchPolicy?: FetchPolicy;
}) => {
  const { orgId } = useParams();
  return useQuery(TEMPLATE_DOC, {
    variables: {
      input: {
        templateId: props?.templateId,
        organizationId: orgId!,
      },
    },
    skip: !orgId,

    fetchPolicy: props?.fetchPolicy,
  });
};

graphql(`
  fragment TemplateFields on Template {
    id
    chainId
    to
    value
    data
    operation
    organizationId
    name
    createdAt
    createdBy {
      id
      firstName
      lastName
      email
    }
  }
`);

const TEMPLATE_DOC = graphql(`
  query getTemplate($input: GetTemplateInput!) {
    template(input: $input) {
      ...TemplateFields
    }
  }
`);
