import { LinkOrganization } from "../organization/index.ts";
import { Button } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { AutomationsTable } from "./AutomationsTable.tsx";
import { IncludedAutomationState } from "./types.ts";
import { FolderPlusIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

export const AutomationsView = () => {
  const [includedState, setIncludedState] =
    useState<IncludedAutomationState>("active");
  return (
    <PageWrapper
      title="Automations"
      actions={[
        <LinkOrganization to="/builder">
          <Button size="sm" LeftIcon={<FolderPlusIcon className="size-4" />}>
            New Build
          </Button>
        </LinkOrganization>,
      ]}
    >
      <AutomationsTable
        includedState={includedState}
        setIncludedState={setIncludedState}
      />
    </PageWrapper>
  );
};

export type Automation = Readonly<{
  automationName: string;
  safeAccount: string;
  tasks: number;
  triggers: number;
  date: string;
  initiator: string;
  status: string;
}>;
