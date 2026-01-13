import { mapExecutionToExecutionTransaction } from "../../automations/utils/automation.ts";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { useOrgTransactions } from "../../hooks/queries/useOrgTransactions.ts";
import { cn } from "../../lib/utils.ts";
import { useNavigateOrg } from "../../organization/index.ts";
import { TransactionsTable } from "../../transactions/components/TransactionsTable.tsx";
import { TRANSACTIONS_TABS } from "../../transactions/types";
import { checkIfIsHistoryTx } from "../../transactions/utils/checkIfIsHistoryTx";
import { Avatar } from "../../ui/components/Avatar.tsx";
import { CenteredSpinner } from "../../ui/components/CenteredSpinner.tsx";
import { Divider } from "../../ui/components/Divider.tsx";
import { PageWrapper } from "../../ui/components/PageWrapper.tsx";
import { Tabs } from "../../ui/components/Tabs.tsx";
import { Tooltip } from "../../ui/components/Tooltip.tsx";
import { Card, SelectInput } from "../../ui/index.ts";
import { formatAmount, formatUSDAmount } from "../../utils/assets.ts";
import { cardClasses } from "../../utils/constants.ts";
import { useUserSafeRoles } from "../../utils/hooks/useUserSafeRole";
import { useQueryParams } from "../../utils/index.ts";
import { Automations } from "../components/SafeAutomations.tsx";
import { SafeHeader } from "../components/SafeHeader.tsx";
import { PolicyRules } from "../components/SafePolicyRules.tsx";
import { SafeSettings } from "../components/SafeSettings.tsx";
import { OrganizationSafeWithBalances } from "../hooks/useOrganizationSafesWithBalances.ts";
import { useSafeWithBalanceAndPolicies } from "../hooks/useSafeWithBalanceAndPolicies.ts";
import {
  getAutomationExecutedLogs,
  getContractAddress,
  getProvider,
  TOKEN_INFO_BY_CHAIN_ADDRESS,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address.ts";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId.ts";
import { getHealthFactor } from "@fountain/web3-functions/web3-functions/automation-manager/utils";
import {
  ArrowsUpDownIcon,
  Cog6ToothIcon,
  CubeIcon,
  PlayIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { useQuery, useQuery as useTanstackQuery } from "@tanstack/react-query";
import DefiUtils from "defi-utils";
import { formatUnits } from "ethers";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { twMerge } from "tailwind-merge";

//
// #region Transactions {{{
//

type TransactionToShowOptionsType = "all" | "owners" | "delegates";
const transactionToShowOptions = [
  { label: "All", value: "all" },
  { label: "Owners", value: "owners" },
  { label: "Delegates", value: "delegates" },
];

const Transactions = ({ safe }: { safe: OrganizationSafeWithBalances }) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [transactionOptionToShow, setTransactionOptionToShow] =
    useState<TransactionToShowOptionsType>("all");

  const { data, loading: isTransactionsLoading } = useOrgTransactions({
    safeId: safe.safeId,
  });

  const isHistoryTabOpen = activeTabIndex === 1;

  // fetch all executions by safeAddress
  // then fetch all details
  const { data: executedAutomations, isLoading: isAutosExecutedLoading } =
    useTanstackQuery({
      queryKey: [`automationLogs-${safe.safeAddress}-${activeTabIndex}`],
      queryFn: async () => {
        if (!isHistoryTabOpen) {
          return [];
        }
        const automationsExecuted = await getAutomationExecutedLogs({
          chainId: Number(safe.chainId),
          safeAddress: safe.safeAddress,
        });

        return automationsExecuted.map((execution) =>
          mapExecutionToExecutionTransaction(execution, safe),
        );
      },
    });

  const safeTransactions = useMemo(
    () => data?.transactions.filter((t) => t.safe.safeId === safe.safeId),
    [data?.transactions, safe.safeId],
  );

  const transactions = useMemo(() => {
    if (!safeTransactions) return [];
    if (transactionOptionToShow === "all") return safeTransactions;

    return safeTransactions.filter((transaction) => {
      const isDelegateTransaction = [
        "DelegateTransfer",
        "DelegateSmartContractTransaction",
        "DelegateBatchTransaction",
        "DelegateSwap",
      ].includes(transaction.__typename);

      return transactionOptionToShow === "owners"
        ? !isDelegateTransaction
        : isDelegateTransaction;
    });
  }, [safeTransactions, transactionOptionToShow]);

  const transactionsToShow = useMemo(() => {
    if (isHistoryTabOpen) {
      return [
        ...transactions.filter((transaction) =>
          checkIfIsHistoryTx(transaction.status),
        ),
        // only include executedAutomations as part of the history
        ...(executedAutomations ?? []),
      ];
    }
    return transactions
      .filter((transaction) => !checkIfIsHistoryTx(transaction.status))
      .sort((a, b) => {
        if (
          // Check if both are not delegate transactions
          a.__typename !== "DelegateTransfer" &&
          b.__typename !== "DelegateTransfer" &&
          a.__typename !== "DelegateSmartContractTransaction" &&
          b.__typename !== "DelegateSmartContractTransaction" &&
          a.__typename !== "DelegateBatchTransaction" &&
          b.__typename !== "DelegateBatchTransaction" &&
          a.__typename !== "DelegateSwap" &&
          b.__typename !== "DelegateSwap"
        ) {
          return a.nonce - b.nonce;
        }
        return 0;
      });
  }, [executedAutomations, isHistoryTabOpen, transactions]);

  const loading = isTransactionsLoading || isAutosExecutedLoading;

  return (
    <Card>
      <div>
        <div className="flex w-full items-center justify-between gap-md pb-sm">
          <div className="w-5/6">
            <Tabs
              tabs={TRANSACTIONS_TABS}
              activeTabIndex={activeTabIndex}
              onTabClick={setActiveTabIndex}
            />
          </div>
          <div className="w-1/6">
            <SelectInput
              options={transactionToShowOptions}
              value={transactionOptionToShow}
              showLabel={false}
              className="w-full"
              onChange={(e) =>
                setTransactionOptionToShow(e as TransactionToShowOptionsType)
              }
            />
          </div>
        </div>
        {loading ? (
          <div className="flex items-center gap-3">
            <Spinner />
            <span className="text-sm font-medium text-muted">
              Loading Transactions...
            </span>
          </div>
        ) : !transactionsToShow?.length ? (
          <div className="flex h-40 items-center justify-center">
            <span className="text-sm font-medium text-muted">
              No transactions found
            </span>
          </div>
        ) : (
          <TransactionsTable
            filteringOnSafe
            transactions={transactionsToShow}
            isHistoryView={isHistoryTabOpen}
          />
        )}
      </div>
    </Card>
  );
};

//
// #endregion Transactions }}}
// #region Holdings
//

type HoldingType = Readonly<{
  assetImageSrc?: string;
  name: string;
  qty: string;
  symbol: string;
  amountInUSD: string;
}>;

const Holding = ({
  holding,
  classes,
}: Readonly<{
  holding: HoldingType;
  classes?: {
    root?: string;
  };
}>) => {
  const { name, qty, symbol, amountInUSD, assetImageSrc } = holding;
  const rootContainerClasses = twMerge(
    "flex flex-1 items-center",
    classes?.root,
  );

  return (
    <div className={rootContainerClasses}>
      <div className="flex flex-1 items-center space-x-3">
        <Avatar src={assetImageSrc} type="asset" size="lg" />
        <div className="flex flex-col">
          <span className="text-headings">{name}</span>
          <Tooltip title={`${qty} ${symbol}`}>
            <span className="text-sm font-medium text-muted">{`${formatAmount(
              qty,
            )} ${symbol}`}</span>
          </Tooltip>
        </div>
      </div>
      <span
        className={cn(
          "text-sm font-medium text-body",
          !amountInUSD && "hidden",
        )}
      >{`${formatUSDAmount(amountInUSD)} USD`}</span>
    </div>
  );
};

const Holdings = ({ safe }: { safe: OrganizationSafeWithBalances }) => {
  const assets = useMemo<HoldingType[]>(() => {
    if (!safe) return [];

    return safe.balances.map((balance) => {
      const assetInformation = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
        ChainAddress.of(
          ChainId.ofIntOrThrow(BigInt(safe.chainId)),
          Address.ofStringOrThrow(balance.asset.contractAddress),
        ),
      );

      if (!assetInformation) {
        let qty = "";
        try {
          qty = balance.asset.decimals
            ? formatUnits(balance.assetBalance, balance.asset.decimals)
            : "";
        } catch (e) {
          //
        }
        return {
          amountInUSD: "",
          name: balance.asset.name || "Unknown Asset",
          qty,
          symbol: balance.asset.symbol,
          assetImageSrc: "",
        };
      }

      const valInFullDecimals = new DefiUtils(
        balance.assetBalance,
      ).toFullDecimals(assetInformation?.decimals ?? 1);
      return {
        amountInUSD: valInFullDecimals
          .toUSD(balance.asset.priceQuote?.price ?? 1)
          .toString(),
        name: assetInformation?.name ?? "",
        qty: valInFullDecimals.toString(),
        symbol: balance.asset.symbol,
        assetImageSrc: assetInformation?.logoURI,
      };
    });
  }, [safe]);

  return (
    <Card>
      <div className="flex flex-col space-y-6">
        <span className="text-lg font-semibold">Holdings in Safe</span>
        <div className="grid grid-cols-3 gap-x-10 gap-y-6">
          {assets.map((item, i) => {
            const showVerticalBorder = i % 3 !== 0;
            return (
              <div key={item.name} className="flex items-center space-x-10">
                {showVerticalBorder && (
                  <Divider variant="vertical" className="h-full" />
                )}
                <Holding holding={item} />
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

const Stats = ({ safe }: { safe: OrganizationSafeWithBalances }) => {
  const chainId = safe.chainId;
  const provider = getProvider(chainId);
  const aavePool = getContractAddress(chainId, "aaveV3Pool");
  const { data: healthFactor, isLoading } = useQuery({
    queryKey: [`healthFactor-${safe.safeAddress}`],
    queryFn: async () => {
      if (!provider) {
        return null;
      }
      return getHealthFactor({
        lendingPoolAddress: aavePool,
        userAddress: safe.safeAddress,
        provider,
      });
    },
  });
  if (isLoading) {
    return (
      <Card>
        <div className="flex flex-col space-y-6">
          <CenteredSpinner />
        </div>
        ;
      </Card>
    );
  }
  // to have a health factor, we need both collateral and debt
  if (
    !healthFactor ||
    !healthFactor.totalCollateralETH ||
    !healthFactor.totalDebtETH
  ) {
    return null;
  }
  const parsedHealthFactor = healthFactor.parsedHealthFactor;
  return (
    <Card>
      <div className="flex flex-col space-y-6">
        <span className="text-lg font-semibold">Additional Stats</span>
        <div className="grid grid-cols-3 gap-x-10 gap-y-6">
          <div className="flex items-center space-x-10">
            <span className="text-sm font-medium text-muted">
              Health Factor on Aave:
            </span>
            <span className="text-sm font-medium text-body">
              {formatAmount(parsedHealthFactor, {
                significantDigits: 4,
              })}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

//
// #endregion Holdings }}}
// #region SafeView {{{
//

const TABS = [
  {
    label: "Overview",
    Icon: CubeIcon,
  },
  {
    label: "Transactions",
    Icon: ArrowsUpDownIcon,
  },
  {
    label: "Automations",
    Icon: PlayIcon,
  },
  {
    label: "Policy Rules",
    Icon: ShieldCheckIcon,
  },
  {
    label: "Settings",
    Icon: Cog6ToothIcon,
  },
];

export const SafeView = () => {
  const { id: safeId = "" } = useParams();
  const queryParams = useQueryParams();
  const navigate = useNavigateOrg();
  const tab = queryParams.get("tab");
  let activeTabIndex = tab ? Number(tab) : 0;
  if (isNaN(activeTabIndex) || activeTabIndex < 0 || activeTabIndex > 4) {
    activeTabIndex = 0;
  }
  const setActiveTabIndex = (newTab: number) => {
    // Update query params
    const newParams = new URLSearchParams(queryParams);
    newParams.set("tab", newTab.toString());

    // Navigate to new URL with updated params
    navigate(`/account/${safeId}/?${newParams.toString()}`);
  };

  //
  // #region Populate Data {{{
  //

  const {
    safe,
    loading: isSafesLoading,
    refetch: refetchSafe,
  } = useSafeWithBalanceAndPolicies({
    safeId,
  });

  const { data: userSafeRoles } = useUserSafeRoles(safeId);

  //
  // #endregion Populate Data }}}
  // #region Render UI {{{
  //

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        {
          title: "Accounts",
          link: "/accounts",
        },
        {
          title: "Details",
          link: "/details",
        },
      ]}
      loading={isSafesLoading}
      loadingText="Loading account..."
    >
      {safe && (
        <div className="flex flex-1 flex-col space-y-5 px-6 py-3">
          <SafeHeader
            safe={safe}
            userSafeRoles={userSafeRoles ?? []}
            refetchSafe={async () => {
              await refetchSafe();
            }}
          />
          <div className={twMerge("flex items-center space-x-3", cardClasses)}>
            <Tabs
              tabs={TABS}
              activeTabIndex={activeTabIndex}
              onTabClick={setActiveTabIndex}
            />
          </div>

          {(() => {
            switch (activeTabIndex) {
              case 0:
                return (
                  <div className="flex w-full flex-col gap-1">
                    <Holdings safe={safe} />
                    <Stats safe={safe} />
                  </div>
                );
              case 1:
                return <Transactions safe={safe} />;
              case 2:
                return <Automations safe={safe} />;
              case 3:
                return (
                  <PolicyRules
                    safe={safe}
                    userSafeRoles={userSafeRoles ?? []}
                  />
                );
              case 4:
                return (
                  <SafeSettings
                    safe={safe}
                    userSafeRoles={userSafeRoles ?? []}
                  />
                );
              default:
                return;
            }
          })()}
        </div>
      )}
    </PageWrapper>
  );
};
//
// #endregion SafeView }}}
//
