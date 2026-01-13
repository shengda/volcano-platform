import { Tooltip } from "../../../ui/components/Tooltip";
import { UserInfo } from "../../../ui/components/UserInfo.tsx";
import { Badge, Divider } from "../../../ui/index.ts";
import { useOrganizationWalletGroups } from "../../hooks/useOrganizationWalletGroups.ts";
import { WalletDetail } from "../../types.ts";
import { WalletDetailHeader } from "./WalletDetailHeader.tsx";
import {
  SUPPORTED_NETWORKS,
  getNetworkByChainId,
} from "@fountain/protocol-sdk/src/networks/networks.ts";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId.ts";
import { ReactNode, useMemo } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  walletDetail?: WalletDetail;
  footer?: ReactNode;
  hideHeader?: boolean;
  hideOwner?: boolean;
  classes?: {
    root?: string;
  };
};

export const WalletDetailsCard = ({
  walletDetail,
  footer,
  hideHeader,
  hideOwner,
  classes,
}: Props) => {
  const { walletGroups } = useOrganizationWalletGroups();

  const groups = useMemo(() => {
    return walletGroups.filter((group) => {
      return group.wallets.some(
        (wallet) => wallet.walletId === walletDetail?.id,
      );
    });
  }, [walletGroups, walletDetail]);

  const walletDetails = useMemo(
    () => [
      ...(!hideOwner
        ? [
            {
              label: "Owner",
              value: (
                <UserInfo
                  classes={{
                    userName: "text-base",
                  }}
                  avatarSize="xs"
                  name={walletDetail?.owner || "Unknown"}
                />
              ),
            },
          ]
        : []),
      {
        label: "Signing Capability",
        value: "Yes",
      },
      {
        label: "Deposit Destination",
        value: "Yes",
      },
      {
        label: "Groups",
        value: (
          <div className="flex items-center gap-2xs">
            {groups.map((group) => (
              <Badge label={group.name} key={group.id} />
            ))}
          </div>
        ),
      },
      {
        label: "Networks",
        value: (
          <div className="relative flex max-w-full items-center gap-2">
            {(() => {
              const networks = walletDetail?.chainIds?.includes(
                ChainId.ANY_CHAIN_ID,
              )
                ? SUPPORTED_NETWORKS
                : walletDetail?.chainIds?.map((chainId) =>
                    getNetworkByChainId(chainId),
                  );
              return networks?.map((network, index) => (
                <Tooltip title={network.name} key={index}>
                  <img
                    src={network.logoUrl}
                    alt={network.name}
                    className={"h-6 w-6 min-w-6"}
                  />
                </Tooltip>
              ));
            })()}
          </div>
        ),
      },
    ],
    [walletDetail, hideOwner, groups],
  );

  return (
    <div className={twMerge("flex flex-col space-y-4", classes?.root)}>
      {!hideHeader && (
        <WalletDetailHeader
          classes={{
            title: "flex-1",
          }}
          walletDetail={walletDetail}
        />
      )}
      <div className="flex flex-col space-y-3">
        {walletDetails.map(({ label, value }) => {
          const isStringValue = typeof value === "string";
          return (
            <div key={label} className="flex items-center space-x-1">
              <span className="font-medium text-body">{`${label}:`}</span>
              {isStringValue && (
                <span className="flex flex-1 justify-end text-body">
                  {value}
                </span>
              )}
              {!isStringValue && (
                <div className="flex flex-1 justify-end">{value}</div>
              )}
            </div>
          );
        })}
      </div>
      {!!footer && <Divider variant="horizontal" className="w-full" />}
      {footer}
    </div>
  );
};
