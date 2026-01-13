import { useGetExecutedAutomationsBulk } from "../../automations/hooks/useGetAutomationsExecuted";
import { mapExecutionToExecutionTransaction } from "../../automations/utils/automation";
import { organizeSafesByChainId } from "../../automations/utils/organizeSafesByChainId";
import { useOrgTransactions } from "../../hooks/queries/useOrgTransactions";
import { LinkOrganization } from "../../organization";
import { useOrganizationSafesCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { Button, Card, Tabs } from "../../ui";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { Tooltip } from "../../ui/components/Tooltip.tsx";
import { TransactionsTable } from "../components/TransactionsTable";
import { TRANSACTIONS_TABS } from "../types";
import { checkIfIsHistoryTx } from "../utils/checkIfIsHistoryTx";
import { boolFilter } from "@fountain/common/src/Undefined";
import { ArrowDownTrayIcon } from "@heroicons/react/16/solid";
import { useMemo, useState, useRef, forwardRef } from "react";

type TransactionsTableRef = {
  exportTrigger: () => void;
};

export const TransactionsView = (): JSX.Element => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const transactionsTableRef = useRef<TransactionsTableRef>(null);

  return (
    <PageWrapper title="Transactions">
      <Card className="mb-sm">
        <Tabs
          tabs={TRANSACTIONS_TABS}
          activeTabIndex={activeTabIndex}
          onTabClick={setActiveTabIndex}
          dropdownItems={[
            <LinkOrganization to="/builder">
              <Button size="sm" variant="outlinedNoBorder">
                New Transaction
              </Button>
            </LinkOrganization>,
            <Tooltip title="Export as .xlsx">
              <Button
                variant="outlinedNoBorder"
                size="sm"
                LeftIcon={<ArrowDownTrayIcon className="size-4 " />}
                onClick={() => transactionsTableRef.current?.exportTrigger()}
              >
                Export
              </Button>
            </Tooltip>,
          ]}
        />
      </Card>
      <TransactionsViewWrapperless
        activeTabIndex={activeTabIndex}
        ref={transactionsTableRef}
      />
    </PageWrapper>
  );
};

type TransactionsViewWrapperlessProps = {
  activeTabIndex: number;
};

export const TransactionsViewWrapperless = forwardRef<
  { exportTrigger: () => void },
  TransactionsViewWrapperlessProps
>(({ activeTabIndex }, ref) => {
  const { data, loading: isTransactionsLoading } = useOrgTransactions();

  const isHistoryTabOpen = activeTabIndex === 1;
  const { safes, loading: isSafesLoading } = useOrganizationSafesCompact(
    undefined,
    !isHistoryTabOpen,
  ); // forceSkip if not history tab

  const { data: rawExecutedAutomations } = useGetExecutedAutomationsBulk(
    organizeSafesByChainId(safes),
  );

  const safesIds = safes.map((s) => s.safeId);

  const executedAutomations = rawExecutedAutomations
    ?.map((execution) => {
      const safe = safes.find(
        (safe) =>
          safe.safeAddress.toLowerCase() === execution.safe.toLowerCase(),
      );
      if (!safe) {
        console.error("Safe not found for automated execution", execution.safe);
        return;
      }
      return mapExecutionToExecutionTransaction(execution, safe);
    })
    .filter(boolFilter);

  const transactionsToShow = useMemo(() => {
    const _data = data ?? { transactions: [] };

    if (isHistoryTabOpen) {
      return [
        ..._data.transactions.filter(
          (transaction) =>
            checkIfIsHistoryTx(transaction.status) &&
            safesIds.includes(transaction.safe.safeId),
        ),
        ...(executedAutomations ?? []),
      ];
    }
    return _data.transactions.filter(
      (transaction) =>
        !checkIfIsHistoryTx(transaction.status) &&
        safesIds.includes(transaction.safe.safeId),
    );
  }, [data, isHistoryTabOpen, executedAutomations, safesIds]);

  if (isTransactionsLoading || isSafesLoading) {
    return <CenteredSpinner />;
  }

  return (
    <Card>
      {transactionsToShow.length === 0 ? (
        <div className="flex h-40 items-center justify-center">
          <span className="text-sm font-medium text-muted">
            No transactions found
          </span>
        </div>
      ) : (
        <TransactionsTable
          transactions={transactionsToShow}
          showSafe
          isHistoryView={isHistoryTabOpen}
          ref={ref}
        />
      )}
    </Card>
  );
});
