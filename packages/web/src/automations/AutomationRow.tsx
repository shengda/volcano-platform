import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import { Skeleton } from "../components/ui/Skeleton";
import { TableCell, TableRow } from "../components/ui/Table";
import { FullSafeIntentFragment } from "../gql/generated/graphql";
import {
  AutomationEventWithTypename,
  UnifiedAutomationData,
} from "../hooks/queries/useGetUnifiedOrgAutomations";
import { useDecodeSafeExecTransaction } from "../hooks/useDecodeSafeExecTransaction";
import { useDecodeStartAutomationTransaction } from "../hooks/useDecodeStartAutomationTransaction";
import { useAutomation } from "../hooks/web3/useAutomation";
import { cn } from "../lib/utils";
import { useNavigateOrg } from "../organization/hooks/useNavigateOrg";
import { useSafeCompact } from "../safes/hooks/useSafeCompact";
import { Badge, UserAvatar } from "../ui";
import { CopyButton } from "../ui/components/CopyButton";
import { truncate } from "../utils";
import { createUnknownExternalAddress } from "../utils/addresses";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ExclamationCircleIcon,
  PauseIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";
import { ClockIcon } from "@heroicons/react/24/solid";
import * as React from "react";
import { useTransaction } from "wagmi";

const makeIdentifier = (safeAddress: string, taskId: string, chainId: number) =>
  // IF YOU CHANGE THIS CODE YOU MUST ALSO CHANGE IT IN api/src/notification/email/index.ts
  // TODO: Use query params instead of creating this string with dashes
  `${safeAddress}-${taskId.toString()}-${chainId}`;

type ActualAutomation = UnifiedAutomationData | AutomationEventWithTypename;

type AutomationRowInputType = ActualAutomation | FullSafeIntentFragment;

const useGetPreppedDataForAutomation = (
  automation: ActualAutomation | undefined,
) => {
  const { data } = useAutomation(
    automation
      ? {
          automationManagerAddress: automation.address,
          safeAddress: automation.safe,
          automationNonce: automation.automationNonce,
          chainId: Number(automation.chainId),
        }
      : undefined,
  );
  const automationStruct = data?.automation;

  const { wallets, loading: isLoadingWallets } = useOrganizationWallets();
  const { data: transaction } = useTransaction({
    chainId: automation ? Number(automation.chainId) : undefined,
    hash: automation ? automation.transactionHash : undefined,
  });

  // decode the tx calldata (safe.execTransaction) to get the createAutomation tx data
  const safeData = useDecodeSafeExecTransaction(transaction?.input);

  // decode tx data
  const { data: decodedData } = useDecodeStartAutomationTransaction({
    chainId: automation?.chainId ?? 0,
    calldata: safeData?.data ?? "",
    skip: !transaction,
  });

  const { tasks, triggers } = decodedData ?? {};

  const startDate = automation
    ? new Date(+automation.blockTimestamp.toString() * 1_000)
    : undefined;

  const initiator = React.useMemo(() => {
    if (!transaction || isLoadingWallets) return undefined;
    return (
      wallets.find(
        (w) => w.address.toLowerCase() === transaction.from.toLowerCase(),
      ) ?? createUnknownExternalAddress(transaction.from)
    );
  }, [transaction, wallets, isLoadingWallets]);

  const { safe } = useSafeCompact({
    chainId: automation
      ? ChainId.ofIntOrThrow(BigInt(automation.chainId))
      : undefined,
    safeAddress: automation ? automation.safe : undefined,
  });

  if (!automation) {
    return {
      automationStruct: undefined,
      initiator: undefined,
      safe: undefined,
      isAutomationActive: undefined,
      isAutomationCancelled: undefined,
      startDate: undefined,
      tasks: undefined,
      triggers: undefined,
      navUrl: undefined,
    };
  }

  // these values are based on GEBoolLib
  const isAutomationActive = Number(automationStruct?.status ?? -1) === 1;
  const isAutomationCancelled = Number(automationStruct?.status ?? -1) === 0;

  // IF YOU CHANGE THIS URL YOU MUST ALSO CHANGE IT IN api/src/notification/email/index.ts
  const navUrl = automation
    ? `/automations/${makeIdentifier(
        automation.safe,
        automation.taskId,
        Number(automation.chainId),
      )}`
    : undefined;

  return {
    automationStruct,
    initiator,
    safe,
    isAutomationActive,
    isAutomationCancelled,
    startDate,
    tasks,
    triggers,
    navUrl,
  };
};

const useGetPreppedDataForSafeIntent = (
  intent: FullSafeIntentFragment | undefined,
) => {
  if (!intent) {
    return {
      automationStruct: undefined,
      initiator: undefined,
      safe: undefined,
      isAutomationActive: undefined,
      isAutomationCancelled: undefined,
      startDate: undefined,
      tasks: undefined,
      triggers: undefined,
      navUrl: undefined,
    };
  }

  const navUrl = `/safeintent/${intent.id}`;
  const createdBy = intent.createdBy;
  const safe = intent.safe;
  const isActive = ["PROPOSED", "ACTIVE"].includes(
    intent.actionStatus as "PROPOSED" | "ACTIVE",
  );

  const initiatorSignature = intent
    ? intent.signatures.find((signature) => signature.userId === createdBy?.id)
    : undefined;
  const initiator = intent
    ? {
        name: `${createdBy?.firstName} ${createdBy?.lastName}`,
        address: initiatorSignature?.walletAddress,
      }
    : undefined;

  return {
    automationStruct: undefined,
    initiator,
    safe,
    isAutomationActive: isActive,
    isAutomationCancelled: !isActive,
    startDate: intent.createdAt ? new Date(intent.createdAt) : undefined,
    tasks: { tasks: undefined },
    triggers: { count: undefined },
    navUrl,
  };
};

const useGetPreppedData = (input: AutomationRowInputType) => {
  const intent = input.__typename === "SafeIntent" ? input : undefined;
  const automation = input.__typename !== "SafeIntent" ? input : undefined;
  const dataFromIntent = useGetPreppedDataForSafeIntent(intent);
  const dataFromAutomation = useGetPreppedDataForAutomation(automation);

  let PreppedBadge: React.ReactNode;
  if (automation) {
    // automationStruct defines whether we have loaded the active vs inactive. if not loaded then show skeleton
    if (!dataFromAutomation.automationStruct) {
      PreppedBadge = <Skeleton className="h-5 w-16" />;
    } else {
      PreppedBadge = (
        <Badge
          theme={
            dataFromAutomation.isAutomationActive
              ? "success"
              : dataFromAutomation.isAutomationCancelled
                ? "danger"
                : "neutral"
          }
          label={
            dataFromAutomation.isAutomationActive
              ? "Active"
              : dataFromAutomation.isAutomationCancelled
                ? "Cancelled"
                : "Paused"
          }
          RenderIcon={
            dataFromAutomation.isAutomationActive ? PlayIcon : PauseIcon
          }
        />
      );
    }
  } else {
    if (!intent) {
      PreppedBadge = <Badge theme="neutral" label="Unknown" />;
    } else if (intent?.actionStatus === "COMPLETE") {
      PreppedBadge = (
        <Badge
          theme="information"
          label="Completed"
          RenderIcon={ExclamationCircleIcon}
        />
      );
    } else {
      const isAboveSigThreshold =
        intent.signatures.length >= intent.signaturesRequired;
      if (isAboveSigThreshold) {
        PreppedBadge = (
          <Badge theme="success" label="Active" RenderIcon={PlayIcon} />
        );
      } else {
        PreppedBadge = (
          <Badge
            theme="warning"
            label="Needs approvals"
            RenderIcon={ClockIcon}
          />
        );
      }
    }
  }

  return {
    automationStruct:
      dataFromIntent.automationStruct ?? dataFromAutomation.automationStruct,
    initiator: dataFromIntent.initiator ?? dataFromAutomation.initiator,
    safe: dataFromIntent.safe ?? dataFromAutomation.safe,
    startDate: dataFromIntent.startDate ?? dataFromAutomation.startDate,
    tasks: dataFromIntent.tasks ?? dataFromAutomation.tasks,
    triggers: dataFromAutomation.triggers ?? dataFromIntent.triggers,
    navUrl: dataFromIntent.navUrl ?? dataFromAutomation.navUrl,
    PreppedBadge,
  };
};

export const AutomationRow: React.FC<{
  automation: AutomationRowInputType;
  className?: string;
  withLabel?: boolean;
  displayNameColumn?: boolean;
}> = ({
  className,
  automation,
  withLabel = false,
  displayNameColumn = false,
}) => {
  const navigate = useNavigateOrg();

  const {
    initiator,
    safe,

    startDate,
    tasks,
    triggers,
    navUrl,
    PreppedBadge,
  } = useGetPreppedData(automation);

  return (
    <TableRow
      className={cn("cursor-pointer", className)}
      onClick={() => navigate(navUrl ?? "")}
    >
      <TableCell className="w-max">
        {withLabel ? <p className="mb-1 w-max text-xs text-muted">Safe</p> : ""}
        <div
          className={cn(
            "flex w-max gap-x-1",
            withLabel ? "flex-wrap items-center" : "flex-col",
          )}
        >
          {safe ? <p>{safe.name}</p> : <Skeleton className="h-5 w-19" />}
          {safe ? (
            <div className="flex items-center gap-1">
              <p className="text-xs text-muted">{truncate(safe.safeAddress)}</p>
              <CopyButton content={safe.safeAddress} />
            </div>
          ) : (
            <Skeleton className="h-4 w-19" />
          )}
        </div>
      </TableCell>
      {displayNameColumn && (
        <TableCell>
          {withLabel ? (
            <p className="mb-1 w-max text-xs text-muted">Automation Name</p>
          ) : (
            ""
          )}
          {/* Automation name will be undefined if onchain taskIds cannot be matched with a database entry (a bug) */}
          <p>{automation.name ?? "Unnamed"}</p>
        </TableCell>
      )}
      <TableCell>
        {withLabel ? (
          <p className="mb-1 w-max text-xs text-muted">Initiator</p>
        ) : (
          ""
        )}
        <div className="flex items-center gap-2">
          {initiator ? (
            <UserAvatar
              size="sm"
              className={withLabel ? "h-6 w-6" : "h-8 w-8"}
              name={initiator.name}
            />
          ) : (
            <Skeleton className="h-8 w-8 rounded-full" />
          )}
          {initiator?.name ? (
            <div>
              <p className="text-sm">{initiator.name}</p>
              {!withLabel && initiator.address && (
                <p className="text-xs text-muted">
                  {truncate(initiator.address)}
                </p>
              )}
            </div>
          ) : (
            <Skeleton className="h-9 w-16" />
          )}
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
          {startDate ? (
            <p className="text-sm">
              {startDate?.toLocaleTimeString(undefined, { timeStyle: "short" })}
            </p>
          ) : (
            <Skeleton className="h-5 w-16" />
          )}
          {startDate ? (
            <p className="text-xs text-muted">
              {startDate.toLocaleDateString(undefined, {
                dateStyle: "long",
              })}
            </p>
          ) : (
            <Skeleton className="h-4 w-16" />
          )}
        </div>
      </TableCell>
      <TableCell>
        {withLabel && <p className="mb-1 w-max text-xs text-muted">Status</p>}
        {PreppedBadge}
      </TableCell>
    </TableRow>
  );
};
