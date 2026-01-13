import { Avatar, Badge, Divider } from "../../ui";
import { formatDateV2, truncate } from "../../utils";
import { MetamaskIcon } from "../assets";
import { CopyButton } from "./CopyButton.tsx";
import {
  TimelineRow,
  TransactionActions,
  TransactionStatus,
} from "./TransactionDetailsTimeline.types.ts";
import {
  CheckIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  UserIcon,
  XCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import React, { ReactNode, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import { useAccount } from "wagmi";

type Props = {
  /** Row data */
  timelineRow: TimelineRow;
  /** To hide the timeline trail */
  hideTrail: boolean;
};

const ROW_DETAIL_MAP = {
  [TransactionActions.CREATE]: {
    title: "Created By",
    Icon: PlusIcon,
  },
  [TransactionActions.NEED_APPROVAL]: {
    title: "Approvals",
    Icon: UserIcon,
  },
  [TransactionActions.EXECUTE]: {
    title: "Executed By",
    Icon: CheckIcon,
  },
  [TransactionActions.REJECT]: {
    title: "Reject Initiated By",
    Icon: XCircleIcon,
  },
  [TransactionActions.PAUSE]: {
    title: "Paused By",
    Icon: PauseIcon,
  },
  [TransactionActions.ACTIVATE]: {
    title: "Paused By",
    Icon: PlayIcon,
  },
  [TransactionActions.SIGN_OFF]: {
    title: "Signed off by",
    Icon: PencilIcon,
  },
};

type BadgeProps = {
  label: string;
  Icon: (
    props: Readonly<{ width: number; height: number; className: string }>,
  ) => ReactNode;
  theme:
    | "neutral"
    | "success"
    | "information"
    | "warning"
    | "danger"
    | "violet";
};

const BADGE_DETAIL_MAP: Record<TransactionStatus, BadgeProps> = {
  [TransactionStatus.APPROVED]: {
    label: "Approved",
    Icon: CheckIcon,
    theme: "success",
  },
  [TransactionStatus.PENDING]: {
    label: "Pending",
    Icon: InformationCircleIcon,
    theme: "warning",
  },
  [TransactionStatus.OPTIONAL]: {
    label: "Optional",
    Icon: InformationCircleIcon,
    theme: "neutral",
  },
  [TransactionStatus.REJECTED]: {
    label: "Rejected",
    Icon: XCircleIcon,
    theme: "danger",
  },
};

export const TransactionTimelineRow = ({
  timelineRow,
  hideTrail = false,
}: Props) => {
  const wallet = useAccount();
  const connectedWalletAddress = wallet.isConnected ? wallet.address : null;
  const { signers } = timelineRow ?? {};

  const isPendingApproval = useMemo(
    () => signers.find((item) => item.status === TransactionStatus.PENDING),
    [signers],
  );

  const isApprovalRejected = useMemo(
    () => signers.find((item) => item.status === TransactionStatus.REJECTED),
    [signers],
  );
  const timelineIconClasses = twMerge(
    "flex h-9 w-9 items-center justify-center rounded-full bg-alert-highlight",
    isPendingApproval && "border border-highlight bg-transparent",
    isApprovalRejected && "!bg-alert-error",
  );

  const { title, Icon } = ROW_DETAIL_MAP[timelineRow?.action];

  return (
    <div className="flex space-x-4">
      <div className="flex flex-col items-center">
        <div className={timelineIconClasses}>
          <Icon
            className={twMerge(
              "size-5 text-icon-highlight",
              isApprovalRejected && "text-error",
            )}
          />
        </div>
        {!hideTrail && !isPendingApproval && (
          <Divider
            className={twMerge(
              "w-0.5 !flex-1 !bg-highlight",
              isApprovalRejected && "!bg-action-danger",
            )}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 items-center space-x-1 px-3 py-2">
          <span className="text-sm text-body">{title}</span>
          {timelineRow?.metaData}
        </div>
        {signers.map(({ user, status, createdAt }) => {
          const { name, image, walletAddress } = user ?? {};
          const { label, Icon, theme } = BADGE_DETAIL_MAP[status];
          const isCurrentUser = connectedWalletAddress === walletAddress;
          return (
            <div
              key={user?.walletAddress}
              className="flex flex-1 items-center justify-between space-x-4 py-3"
            >
              <Avatar src={image} type="user" className="h-8 w-8" />
              <div className="flex flex-1 flex-col space-y-1">
                <span className="text-sm text-body">
                  {name}{" "}
                  {isCurrentUser && (
                    <span className="text-sm text-muted">(You)</span>
                  )}
                </span>
                <div className="flex items-center space-x-1">
                  <MetamaskIcon />
                  <span className="text-xs font-medium">
                    {truncate(walletAddress)}
                  </span>
                  <CopyButton content={walletAddress} className="ml-1" />
                </div>
              </div>
              {status !== TransactionStatus.REJECTED &&
                timelineRow?.action !== TransactionActions.CREATE && (
                  <Badge
                    label={label}
                    theme={theme}
                    RenderIcon={Icon}
                    size="sm"
                  />
                )}
              {createdAt && (
                <div className="flex flex-col space-y-1">
                  <span className="text-sm text-body">
                    {formatDateV2(createdAt, "h:mm aa")}
                  </span>
                  <span className="text-xs font-medium text-muted">
                    {formatDateV2(createdAt)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
