import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useMutation } from "@apollo/client";

export function useCreateTemplate() {
  const { invalidateTemplates } = useInvalidateQueries();
  const [createTemplate, status] = useMutation(CREATE_TEMPLATE_DOC, {
    onCompleted: () => invalidateTemplates(),
  });

  return {
    createTemplate,
    status,
  };
}

const CREATE_TEMPLATE_DOC = graphql(`
  mutation CreateTemplate($input: CreateTemplateInput!) {
    createTemplate(input: $input) {
      id
    }
  }
`);
