import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { useOrgTemplates } from "../hooks/queries/useOrgTemplates";
import { useNavigateOrg } from "../organization";
import { Card } from "../ui";
import { TemplateRow } from "./TemplateRow";
import { FolderPlusIcon } from "@heroicons/react/24/outline";

export const TemplatesTable = () => {
  const navigate = useNavigateOrg();
  const { data, loading } = useOrgTemplates();
  const allTemplates = data?.templates;

  if (loading) {
    return (
      <Card className="flex flex-col items-center gap-lg">
        <div className="flex items-center justify-center gap-2 py-14">
          <Spinner />
          <p>Loading templates</p>
        </div>
      </Card>
    );
  }

  if (!allTemplates) {
    throw new Error("Templates data is not available");
  }

  return (
    <Card className="flex flex-col items-center p-3">
      <p className="font-bold">Your Templates</p>
      {allTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-4">
          <p className="max-w-sm text-center text-sm">
            Templates created by members of your organization for automation
            workflows will appear here
          </p>
          <Button className="mt-3" onClick={() => navigate("/templatebuilder")}>
            <FolderPlusIcon className="mr-2 h-4 w-4" />
            New Template
          </Button>
        </div>
      ) : (
        <Table className="border-separate border-spacing-y-2">
          <TableHeader>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Creator</TableCell>
              <TableCell>Tasks</TableCell>
              <TableCell>Triggers</TableCell>
              <TableCell>Date Created</TableCell>
            </TableRow>
          </TableHeader>

          <TableBody>
            {allTemplates.map((template) => (
              <TemplateRow key={template.id} template={template} />
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
};
