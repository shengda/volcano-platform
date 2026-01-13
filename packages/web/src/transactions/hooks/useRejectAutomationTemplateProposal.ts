import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useMutation } from "@apollo/client";

export function useRejectAutomationTemplateProposal() {
  const { invalidateTransactions } = useInvalidateQueries();
  const [rejectAutomationTemplateProposal, status] = useMutation(
    REJECT_AUTOMATION_TEMPLATE_PROPOSAL_DOC,
    {
      onCompleted: () => invalidateTransactions(),
    },
  );

  return {
    rejectAutomationTemplateProposal,
    status,
  };
}

const REJECT_AUTOMATION_TEMPLATE_PROPOSAL_DOC = graphql(`
  mutation RejectAutomationTemplateProposal(
    $input: RejectAutomationTemplateProposalInput!
  ) {
    rejectAutomationTemplateProposal(input: $input)
  }
`);
