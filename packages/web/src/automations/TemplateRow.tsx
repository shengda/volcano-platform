import { TableCell, TableRow } from "../components/ui/Table";
import { GetTemplatesQuery } from "../gql/generated/graphql";
import { useDecodeStartAutomationTransaction } from "../hooks/useDecodeStartAutomationTransaction";
import { cn } from "../lib/utils";
import { useNavigateOrg } from "../organization/hooks/useNavigateOrg";
import { UserAvatar } from "../ui";

export type TemplateType = GetTemplatesQuery["templates"][number];

export const TemplateRow: React.FC<{
  template: TemplateType;
  className?: string;
  withLabel?: boolean;
}> = ({ template, className, withLabel }) => {
  const navigate = useNavigateOrg();

  const navUrl = `/templatebuilder/${template.id}`;

  const createdByName = `${template.createdBy.firstName} ${template.createdBy.lastName}`;

  const {
    data: { tasks, triggers },
    loading,
  } = useDecodeStartAutomationTransaction(
    template
      ? {
          chainId: template.chainId,
          calldata: template.data,
          skip: false,
        }
      : {
          chainId: undefined,
          calldata: undefined,
          skip: true,
        },
  );

  if (loading) {
    // do not show table row if loading
    return <></>;
  }

  const createdAt = new Date(template.createdAt);

  return (
    <TableRow
      className={cn("cursor-pointer", className)}
      onClick={() => navigate(navUrl ?? "")}
    >
      <TableCell>
        {withLabel ? (
          <p className="mb-1 w-max text-xs text-muted">Template Name</p>
        ) : (
          ""
        )}
        <p>{template.name ?? "Unnamed"}</p>
      </TableCell>
      <TableCell>
        {withLabel ? (
          <p className="mb-1 w-max text-xs text-muted">Creator</p>
        ) : (
          ""
        )}
        <div className="flex items-center gap-2">
          <UserAvatar
            size="sm"
            className={withLabel ? "h-6 w-6" : "h-8 w-8"}
            name={createdByName}
          />
          <div>
            <p className="text-sm">{createdByName}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        {withLabel && <p className="mb-1 w-max text-xs text-muted">Tasks</p>}
        <p>
          {tasks?.tasks?.length}
          {withLabel ? " Tasks" : ""}
        </p>
      </TableCell>
      <TableCell>
        {withLabel && <p className="mb-1 w-max text-xs text-muted">Triggers</p>}
        <p>
          {triggers?.count}
          {withLabel ? " Triggers" : ""}
        </p>
      </TableCell>
      <TableCell>
        {withLabel && (
          <p className="mb-1 w-max text-xs text-muted">Date Created</p>
        )}
        <div
          className={cn(
            "flex",
            withLabel
              ? "flex-row items-center gap-x-1"
              : "flex-col items-start",
          )}
        >
          <p className="text-sm">
            {createdAt.toLocaleTimeString(undefined, {
              timeStyle: "short",
            })}
          </p>
          <p className="text-xs text-muted">
            {createdAt.toLocaleDateString(undefined, {
              dateStyle: "long",
            })}
          </p>
        </div>
      </TableCell>
    </TableRow>
  );
};
