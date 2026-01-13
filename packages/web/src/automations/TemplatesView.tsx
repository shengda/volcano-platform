import { LinkOrganization } from "../organization/index.ts";
import { Button } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { DefaultTemplatesTable } from "./DefaultTemplatesTable.tsx";
import { TemplatesTable } from "./TemplatesTable.tsx";
import { FolderPlusIcon } from "@heroicons/react/24/outline";

export const TemplatesView = () => {
  return (
    <PageWrapper
      title="Templates"
      actions={[
        <LinkOrganization to="/templatebuilder">
          <Button size="sm" LeftIcon={<FolderPlusIcon className="size-4" />}>
            New Template
          </Button>
        </LinkOrganization>,
      ]}
    >
      <div className="flex flex-col gap-4 p-2">
        <DefaultTemplatesTable />
        <TemplatesTable />
      </div>
    </PageWrapper>
  );
};
