import { useOrganizationWallets } from "../../address-book/hooks/useOrganizationWallets";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/Table";
import { useOrganizationSafesCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { Badge, Card, Divider } from "../../ui";
import { AvatarType } from "../../ui/components/Avatar.types";
import { InlineAssetIdentifier } from "../../ui/components/InlineAssetIdentifier";
import { Tooltip } from "../../ui/components/Tooltip";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { AddressType } from "../../utils/addresses";
import { formatAmount } from "../../utils/assets";
import {
  getAddressByTypename,
  isRuleInvalid,
  RuleType,
  SwapLimitRuleCondition,
} from "../utils.policies";
import { RuleTypeBadge } from "./RuleTypeBadge";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  ALLOW_ALL_ADDRESS,
  TimePeriod,
  TOKEN_INFO_BY_CHAIN_ADDRESS,
} from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TrashIcon } from "@heroicons/react/16/solid";
import { ArrowRightIcon } from "@heroicons/react/16/solid";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { twMerge } from "tailwind-merge";
import { v4 as uuidv4 } from "uuid";
import { useAccount } from "wagmi";

//
// #region SpendingLimitConditionTable {{{
//

type SpendingLimitCondition = Readonly<{
  greaterThan: string;
  timePeriod: TimePeriod;
  ownerApproval: string | number;
  asset: string | undefined;
  id: string;
}>;

export const SpendingLimitConditionsTable = ({
  data,
  isEditing,
  onChange,
  ownersLength,
}: {
  data: SpendingLimitCondition[];
  isEditing?: boolean;
  onChange?: (
    slId: string,
    key: "greaterThan" | "ownerApproval" | "timePeriod" | "delete",
    newValue: string,
  ) => void;
  ownersLength?: number;
}) => {
  const { chainId } = useAccount();

  const connectedChainId = useMemo(() => {
    if (!chainId) return ChainId.ETH_MAINNET;
    return ChainId.ofIntOrThrow(BigInt(chainId));
  }, [chainId]);

  return (
    <Table className="border-separate border-spacing-y-2">
      <TableHeader>
        <TableRow>
          <TableCell>Greater Than</TableCell>
          <TableCell>Owner Approval</TableCell>
          <TableCell>Time Period</TableCell>
          {isEditing && <TableCell />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((condition, i) => {
          let asset = "Unknown Asset";
          if (condition.asset) {
            const assetAddress = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
              ChainAddress.of(
                connectedChainId ?? ChainId.ETH_MAINNET,
                Address.ofStringOrThrow(condition.asset),
              ),
            );
            if (assetAddress) {
              asset = assetAddress.symbol;
            }
          }

          return (
            <TableRow key={condition.id}>
              <TableCell>
                {isEditing ? (
                  <Input
                    value={condition.greaterThan}
                    className="!p-2xs !ring-0"
                    onChange={(e) =>
                      onChange?.(condition.id, "greaterThan", e.target.value)
                    }
                    suffix={
                      <span className="text-nowrap text-xs font-medium text-muted">
                        {asset}
                      </span>
                    }
                    disabled={i === 0}
                  />
                ) : (
                  <Tooltip title={`${condition.greaterThan} ${asset}`}>
                    <span className="text-sm text-body">
                      {formatAmount(condition.greaterThan)} {asset}
                    </span>
                  </Tooltip>
                )}
              </TableCell>
              <TableCell>
                {isEditing ? (
                  <Select
                    onValueChange={(e) =>
                      onChange?.(condition.id, "ownerApproval", e)
                    }
                  >
                    <SelectTrigger className="">
                      <SelectValue
                        title="Owner Approval"
                        placeholder="Owner Approval"
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Array.from({ length: ownersLength ?? 0 }).map(
                          (_, index) => (
                            <SelectItem key={index} value={String(index)}>
                              {String(index)}
                            </SelectItem>
                          ),
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="text-sm text-body">
                    {condition.ownerApproval}
                  </span>
                )}
              </TableCell>
              <TableCell>
                {isEditing ? (
                  <Select
                    onValueChange={(e) =>
                      onChange?.(condition.id, "timePeriod", e)
                    }
                  >
                    <SelectTrigger className="">
                      <SelectValue
                        title="Time Period"
                        placeholder="Time Period"
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="Daily">Daily</SelectItem>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="text-sm text-body">
                    {condition.timePeriod}
                  </span>
                )}
              </TableCell>
              {isEditing && (
                <TableCell>
                  <Button
                    type="button"
                    size="icon"
                    variant={"outline"}
                    className="ml-2 border-primary"
                    onClick={() => onChange?.(condition.id, "delete", "")}
                  >
                    <TrashIcon className="size-4 fill-icon-error" />
                  </Button>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};

//
// #endregion SpendingLimitConditionTable }}}
// #region RuleDetailsCard {{{
//

type WhitelistedAddress = "all" | "none" | "selection";
export const RuleDetailsCard = ({
  whitelistedAddressesDisplay = "inline",
  onClickRemove,
  rule,
}: Readonly<{
  whitelistedAddressesDisplay?: "inline" | "block";
  onClickRemove?: () => void;
  rule: RuleType;
}>) => {
  const { chainId } = useAccount();
  const { safes } = useOrganizationSafesCompact();
  const { wallets: orgWallets } = useOrganizationWallets();
  const enrichedConditions = useMemo(() => {
    if (rule.type !== "spending-limit") return [];
    return rule.conditions.map((condition) => ({
      ...condition,
      asset: rule.asset?.address,
      id: uuidv4(),
    }));
  }, [rule]);

  const whitelistedAddresses = useMemo(() => {
    if (rule.type !== "spending-limit") return [];
    return rule.whitelistedAddresses === ALLOW_ALL_ADDRESS
      ? [ALLOW_ALL_ADDRESS]
      : (rule.whitelistedAddresses as AddressType[])?.map(
          getAddressByTypename,
        ) ?? [];
  }, [rule]);

  const whitelistedAddressType: WhitelistedAddress = useMemo(() => {
    if (rule.type === "smart-contract") return "none";
    if (whitelistedAddresses.includes(ALLOW_ALL_ADDRESS)) {
      return "all";
    }
    if (whitelistedAddresses.length === 0) {
      return "none";
    }
    return "selection";
  }, [whitelistedAddresses, rule]);

  const whitelistedAddressesWithNames = useMemo((): ReadonlyArray<{
    address: Address;
    walletName: string;
    userName?: string;
    type: Exclude<AvatarType, "asset">;
  }> => {
    if (rule.type === "smart-contract") return [];
    return whitelistedAddresses.map((address) => {
      const safe = safes?.find(
        (safe) => Address.ofStringOrThrow(safe.safeAddress) === address,
      );
      if (safe) {
        return {
          address,
          walletName: safe.name,
          type: "safe",
        };
      }

      const wallet = orgWallets?.find(
        (wallet) => Address.ofStringOrThrow(wallet.address) === address,
      );
      if (wallet) {
        if (wallet.__typename === "InternalWallet") {
          return {
            address,
            userName: `${wallet.contact.firstName} ${wallet.contact.lastName}`,
            walletName: wallet.name,
            type: "user",
          };
        }

        if (wallet.__typename === "ExternalWallet") {
          return {
            address,
            walletName: wallet.name,
            userName: `${wallet.contact.firstName} ${wallet.contact.lastName}`,
            type: "external-wallet",
          };
        }
      }

      return {
        address,
        walletName: "Unknown Wallet",
        type: "external-wallet",
      };
    });
  }, [whitelistedAddresses, safes, orgWallets, rule]);

  const hasErrors = useMemo(() => {
    if (rule.type === "swap-limit" || rule.type === "smart-contract") {
      return isRuleInvalid(rule);
    }

    return (
      enrichedConditions.some((condition) => {
        return (
          Number.isNaN(Number(condition.greaterThan)) ||
          Number.isNaN(Number(condition.ownerApproval))
        );
      }) || rule.asset === undefined
    );
  }, [enrichedConditions, rule]);

  const connectedChainId = useMemo(() => {
    if (!chainId) return ChainId.ETH_MAINNET;
    return ChainId.ofIntOrThrow(BigInt(chainId));
  }, [chainId]);

  return (
    <Card
      variant="outlined"
      className={twMerge("p-0", hasErrors && "border-error")}
    >
      {rule.type === "smart-contract" && (
        <>
          <div className="flex w-full items-center justify-between border-b border-primary  p-sm">
            <div className="flex items-center gap-xs">
              <p className="text-sm font-medium text-headings">Rule</p>
              <RuleTypeBadge type={rule.type} />
            </div>
            <div className="flex items-center gap-xs">
              {onClickRemove && (
                <button type="button" onClick={onClickRemove}>
                  <TrashIcon className="size-4 fill-icon-error" />
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-3xs p-sm">
            <p className="text-xs font-medium text-muted">Smart Contract:</p>
            <div className="flex items-center gap-2xs">
              <Tooltip title={rule.contract?.name}>
                <p className="max-w-50 truncate text-sm font-medium text-body">
                  {rule.contract?.name}
                </p>
              </Tooltip>
              <p className="text-sm font-medium text-body">|</p>
              <Tooltip title={rule.contract?.contractAddress}>
                <p className="max-w-40 truncate text-sm font-medium text-muted">
                  {rule.contract?.contractAddress}
                </p>
              </Tooltip>
            </div>
          </div>
          <div className="flex flex-col gap-3xs p-sm pt-0">
            {rule.allowAll ? (
              <p className="text-xs font-medium text-muted">
                All functions are allowed
              </p>
            ) : (
              <>
                <p className="text-xs font-medium text-muted">
                  Selected Functions:
                </p>
                <div className="flex items-center gap-2">
                  {rule.selectedFunctions?.map((func, i) => (
                    <p className="text-sm font-medium text-body">
                      {func.name}
                      {i < rule.selectedFunctions!.length - 1 && (
                        <span>, </span>
                      )}
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
      {rule.type === "spending-limit" && (
        <>
          <div className="flex w-full items-center justify-between border-b border-primary  p-sm">
            <div className="flex items-center gap-xs">
              <p className="text-sm font-medium text-headings">Rule</p>
              <RuleTypeBadge type={rule.type} />
              <Divider variant="vertical" className="h-5" />
              {rule.asset ? (
                Address.ofString(rule.asset.address) && (
                  <InlineAssetIdentifier
                    chainId={connectedChainId}
                    tokenAddress={Address.ofStringOrThrow(rule.asset.address)}
                  />
                )
              ) : (
                <p className="text-xs text-error">Please select an asset</p>
              )}
            </div>
            <div className="flex items-center gap-xs">
              {onClickRemove && (
                <button type="button" onClick={onClickRemove}>
                  <TrashIcon className="size-4 fill-icon-error" />
                </button>
              )}
            </div>
          </div>
          <div
            className={twMerge(
              "flex flex-col gap-sm border-b border-primary p-sm",
              whitelistedAddressesDisplay === "block" &&
                "flex-row justify-between",
            )}
          >
            <p
              className={twMerge(
                "text-sm font-medium text-headings",
                whitelistedAddressesDisplay === "block" &&
                  "text-sm font-medium text-muted",
              )}
            >
              Whitelisted Address
            </p>
            <div
              className={twMerge(
                "flex flex-wrap gap-xs",
                whitelistedAddressesDisplay === "block" && "flex-col gap-2xs",
              )}
            >
              {(() => {
                switch (whitelistedAddressType) {
                  case "all":
                    return (
                      <span className="text-sm text-body">All Addresses</span>
                    );
                  case "none":
                    return (
                      <span className="text-sm text-body">No Addresses</span>
                    );
                  case "selection":
                    return whitelistedAddressesWithNames.map(
                      (whitelistedAddress) => (
                        <UserAddressIdentifier
                          address={whitelistedAddress.address}
                          name={whitelistedAddress.walletName}
                          userName={whitelistedAddress.userName}
                          key={whitelistedAddress.address.toString()}
                          type={whitelistedAddress.type}
                          showAddress={false}
                        />
                      ),
                    );
                }
              })()}
            </div>
          </div>
          <div className="flex flex-col gap-sm p-sm">
            {whitelistedAddressesDisplay === "inline" && (
              <p className="text-sm font-medium text-headings">Conditions</p>
            )}
            <SpendingLimitConditionsTable data={enrichedConditions} />
          </div>
        </>
      )}
      {rule.type === "swap-limit" && (
        <>
          <div className="flex w-full items-center justify-between border-b border-primary  p-sm">
            <div className="flex items-center gap-xs">
              <p className="text-sm font-medium text-headings">Rule</p>
              <RuleTypeBadge type={rule.type} />
              <Divider variant="vertical" className="h-5" />
            </div>
            <div className="flex items-center gap-xs">
              {onClickRemove && (
                <button type="button" onClick={onClickRemove}>
                  <TrashIcon className="size-4 fill-icon-error" />
                </button>
              )}
            </div>
          </div>
          <div className="p-3 pt-5">
            <p className="mb-2 text-xs font-medium text-body">Trading Pair</p>
            <div className="flex items-center gap-sm ">
              <div className="flex items-center gap-2">
                <img
                  src={rule.tradingPair.inputToken?.logoURI}
                  className="h-5 w-5"
                />

                <p className="text-sm text-body">
                  {rule.tradingPair.inputToken?.symbol}
                </p>
              </div>

              <ArrowRightIcon className="size-5 text-icon-information" />
              <div className="flex items-center gap-2">
                <img
                  src={rule.tradingPair.outputToken?.logoURI}
                  className="h-5 w-5"
                />

                <p className="text-sm text-body">
                  {rule.tradingPair.outputToken?.symbol}
                </p>
              </div>
            </div>
          </div>
          <Divider />
          <SwapRuleConditionDetails
            token={requireNotNullish(rule.tradingPair.inputToken)}
            timePeriod={rule.timePeriod}
            condition={rule.conditions.buyLimit}
            title="Buying Limit"
            description="The maximum amount of the input token that can be swapped for the output token within the time period."
          />
          <Divider />
          <SwapRuleConditionDetails
            token={requireNotNullish(rule.tradingPair.outputToken)}
            timePeriod={rule.timePeriod}
            condition={rule.conditions.sellLimit}
            title="Selling Limit"
            description="The maximum amount of the output token that can be swapped for the input token within the time period."
          />
        </>
      )}

      {hasErrors && (
        <p className="pb-2 pl-2 text-xs text-error">
          Required fields are missing or invalid
        </p>
      )}
    </Card>
  );
};

//
// #endregion RuleDetailsCard }}}
// #region RuleGroupDetailsCard {{{
//

export const SwapRuleConditionDetails = ({
  token,
  timePeriod,
  condition,
  title,
  description,
}: {
  token: TokenBasicInfo;
  timePeriod: TimePeriod;
  condition: SwapLimitRuleCondition;
  title: string;
  description: string;
}) => {
  return (
    <div className="flex items-center gap-2 px-3 py-3 text-sm">
      <p className="flex items-center gap-3xs font-medium">
        {title}
        <Tooltip description={description}>
          <QuestionMarkCircleIcon className="size-3.5 text-icon-information" />
        </Tooltip>
      </p>{" "}
      <p className="flex items-center gap-3xs text-body">
        {condition.isUnlimited && (
          <>
            is <span className="font-semibold text-body">Unlimited</span>
          </>
        )}
        {!condition.isUnlimited && (
          <>
            is up to
            <span className="font-semibold text-body">{`${condition.value} ${token.symbol}`}</span>
          </>
        )}
        in a<span className="font-semibold text-body">{timePeriod}</span>{" "}
        period.
      </p>
    </div>
  );
};

export type RuleGroupDetailsCardProps = Readonly<{
  name: string;
  delegates: Address[];
  rules: RuleType[];
  className?: string;
}>;

export const RuleGroupDetailsCard = ({
  delegates,
  name,
  rules,
  className,
}: RuleGroupDetailsCardProps) => {
  const { wallets: orgWallets, loading } = useOrganizationWallets();
  const getDelegateName = (address: Address) => {
    const wallet = orgWallets?.find(
      (wallet) => Address.ofStringOrThrow(wallet.address) === address,
    );
    if (wallet) {
      switch (wallet.__typename) {
        case "InternalWallet":
          return `${wallet.contact.firstName} ${wallet.contact.lastName}`;
        default:
          return wallet.name;
      }
    }

    return "Unknown Wallet";
  };

  return (
    <Card variant="outlined" className={twMerge("border-none p-0 ", className)}>
      <div className="flex w-full items-center justify-between rounded-t-lg border border-information bg-alert-information  p-sm">
        <div className="flex gap-xs">
          <p className="text-headings">{name}</p>
          <Badge
            label="Rule Group"
            theme="information"
            className="border border-brand"
          />
        </div>
      </div>
      <div className="flex flex-col gap-sm border border-t-0 border-primary p-sm">
        <p className="text-sm font-medium text-headings">Delegates</p>
        <div className="flex flex-wrap gap-xs">
          {delegates.length > 0 ? (
            delegates.map((delegate) => {
              return (
                <UserAddressIdentifier
                  address={delegate}
                  loading={loading}
                  name={getDelegateName(delegate)}
                  key={delegate.toString()}
                  type="user"
                  showAddress={false}
                />
              );
            })
          ) : (
            <p className="text-xs text-error">
              Please select at least 1 delegate.
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-sm rounded-b-lg border border-t-0 border-primary p-sm">
        <p className="text-sm font-medium text-headings">Rules</p>
        {rules.length > 0 ? (
          rules.map((rule) => <RuleDetailsCard rule={rule} />)
        ) : (
          <p className="text-xs text-error">Please specify at least 1 rule.</p>
        )}
      </div>
    </Card>
  );
};
