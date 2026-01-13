import { Button } from "../components/ui/Button";
import { SelectWrapperV2 } from "../components/ui/SelectWrapper";
import { Spinner } from "../components/ui/Spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { SafeIntentStatus } from "../gql/generated/graphql";
import { useGetUnifiedOrgAutomations } from "../hooks/queries/useGetUnifiedOrgAutomations";
import { useOrgSafeIntents } from "../hooks/queries/useOrgSafeIntents";
import { useNavigateOrg } from "../organization";
import { SafeCompact } from "../safes/hooks/useSafeCompact";
import { Card } from "../ui";
import { AutomationRow } from "./AutomationRow";
import { IncludedAutomationState } from "./types";
import { FolderPlusIcon } from "@heroicons/react/24/outline";

export const AutomationsTable = ({
  safe,
  includedState,
  setIncludedState,
}: {
  safe?: SafeCompact;
  includedState: IncludedAutomationState;
  setIncludedState: (state: IncludedAutomationState) => void;
}) => {
  const { data: unifiedAutomationData, loading } = useGetUnifiedOrgAutomations({
    safe,
    includedState,
  });

  const { data: intentsData, loading: isIntentsLoading } = useOrgSafeIntents({
    safeIds: safe?.safeId ? [safe.safeId] : undefined,
    actionStatuses:
      includedState === "inactive"
        ? [SafeIntentStatus.Cancelled, SafeIntentStatus.Complete]
        : includedState === "active"
          ? [SafeIntentStatus.Active, SafeIntentStatus.Proposed]
          : undefined,
  });
  const intents = intentsData?.safeIntents;
  const navigate = useNavigateOrg();

  if (loading || isIntentsLoading) {
    return (
      <Card className="flex flex-col items-center gap-lg">
        <div className="flex items-center justify-center gap-2 py-14">
          <Spinner />
          <p>Loading automations</p>
        </div>
      </Card>
    );
  }

  if (!unifiedAutomationData || !intents) {
    throw new Error("Automations data is not available");
  }

  const allAutomations = [...unifiedAutomationData, ...intents].sort((a, b) => {
    let aCreatedAt = 0;
    let bCreatedAt = 0;
    if (
      a.__typename === "StartAutomationTransaction" ||
      a.__typename === "AutomationEvent"
    ) {
      aCreatedAt = Number(a.blockTimestamp);
    } else if (a.__typename === "SafeIntent") {
      aCreatedAt = Number(a.createdAt);
    }

    if (
      b.__typename === "StartAutomationTransaction" ||
      b.__typename === "AutomationEvent"
    ) {
      bCreatedAt = Number(b.blockTimestamp);
    } else if (b.__typename === "SafeIntent") {
      bCreatedAt = Number(b.createdAt);
    }
    return aCreatedAt - bCreatedAt;
  });

  return (
    <Card className="flex flex-col items-center">
      <div className="flex w-full justify-end">
        <div>
          <SelectWrapperV2
            value={includedState}
            onChange={setIncludedState}
            options={["active", "all", "inactive"]}
            SelectRenders={{
              active: <p>Active</p>,
              all: <p>All</p>,
              inactive: <p>Inactive</p>,
            }}
          />
        </div>
      </div>
      {allAutomations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14">
          <p className="text-sm font-bold">No automations found</p>
          <p className="max-w-sm text-center text-sm">
            Fountain allows you to set up automated workflows that gets executed
            by triggers you configure.
          </p>
          <Button className="mt-3" onClick={() => navigate("/builder")}>
            <FolderPlusIcon className="mr-2 h-4 w-4" />
            New build
          </Button>
        </div>
      ) : (
        <Table className="border-separate border-spacing-y-2">
          <TableHeader>
            <TableRow>
              <TableCell>Safe Account</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Initiator</TableCell>
              <TableCell>Tasks</TableCell>
              <TableCell>Triggers</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHeader>

          <TableBody>
            {allAutomations.map((automation) => (
              <AutomationRow
                key={
                  automation.__typename === "SafeIntent"
                    ? automation.id
                    : automation.taskId
                }
                automation={automation}
                displayNameColumn
              />
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
};
