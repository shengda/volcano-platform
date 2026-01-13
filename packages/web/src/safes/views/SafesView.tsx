import { RolePermissionType, SafeState } from "../../gql/generated/graphql";
import { useUserHasPermissions } from "../../organization/hooks/useUserHasPermissions";
import { Button, Card } from "../../ui";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { AddSafeAccountButton } from "../components/AddSafeAccountButton";
import { SafesTable } from "../components/SafesTable";
import { useOrganizationSafesWithDelegates } from "../hooks/useOrganizationSafesWithDelegates";
import { ShieldCheckIcon } from "@heroicons/react/16/solid";
import { useState } from "react";

export const SafesView = () => {
  const hasPermission = useUserHasPermissions();
  const { loading, safes = [] } = useOrganizationSafesWithDelegates(
    undefined,
    true,
  );
  const [showHidden, setShowHidden] = useState(false);
  const visibleSafes = safes.filter((safe) => safe.state === SafeState.Active);
  const hiddenSafes = safes.filter((safe) => safe.state === SafeState.Hidden);

  const canCreateSafe = hasPermission([RolePermissionType.CreateSafe]);
  return (
    <PageWrapper
      title="Accounts"
      actions={[canCreateSafe ? <AddSafeAccountButton /> : null]}
      loading={loading}
      loadingText="Loading Safe Accounts"
    >
      {loading ? (
        <CenteredSpinner />
      ) : (
        <Card>
          {safes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-sm py-10">
              <ShieldCheckIcon className="h-10 w-10 text-icon-information" />
              <p className="text-lg font-medium text-body">
                No Safe Accounts found
              </p>
              <p className="text-center text-sm  text-muted">
                Currently you don’t have any Safe Accounts yet, get started by
                adding your first one.
              </p>
              {canCreateSafe && <AddSafeAccountButton />}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <SafesTable safes={visibleSafes} />
              {!!hiddenSafes.length && (
                <div className="flex w-full flex-row justify-end">
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => setShowHidden(!showHidden)}
                  >
                    <p className="text-sm">
                      {showHidden
                        ? "Hide inactivate safes"
                        : "Show inactive safes"}
                    </p>
                  </Button>
                </div>
              )}
              {showHidden && <SafesTable safes={hiddenSafes} />}
            </div>
          )}
        </Card>
      )}
    </PageWrapper>
  );
};
