import { InlineAddress } from "../components/InlineAddress";
import { InlineToken } from "../components/InlineToken";
import { InlineTokenAmount } from "../components/InlineTokenAmount";
import { InlineTokenSymbol } from "../components/InlineTokenSymbol";
import { cn } from "../lib/utils";
import { GasIcon } from "../ui/assets/GasIcon";
import { getAddressFromAddressType } from "../utils/addresses";
import { formatTokenUnits } from "../utils/assets";
import {
  triggerConditions,
  TriggersEditorUINode,
} from "./transaction-builder/triggers-editor/triggers.types";
import {
  RESOLVER_NODE_BALANCE_TAG,
  RESOLVER_NODE_GAS_PRICE_TAG,
  RESOLVER_NODE_ORACLE_PRICE_TAG,
} from "@fountain/protocol-sdk/src/automations";
import {
  RESOLVER_NODE_LIFI_PRICE_TAG,
  RESOLVER_NODE_ZERO_EX_PRICE_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { BanknotesIcon, CurrencyDollarIcon } from "@heroicons/react/24/outline";
import React from "react";
import { formatUnits } from "viem";

const ItemWrapper: React.FC<
  {
    isRoot?: boolean;
    hasSiblings?: boolean;
    isLast?: boolean;
    label?: React.ReactNode;
    icon?: React.ReactNode;
  } & React.PropsWithChildren
> = ({ isRoot, hasSiblings, icon, isLast, label, children }) => (
  <div className={cn("relative w-full", isRoot ? "pt-0" : "pt-4")}>
    {hasSiblings && (
      <div
        className={cn(
          "absolute left-0 top-0 w-0.5 bg-violet-500",
          isLast ? "h-4" : "h-full",
        )}
      />
    )}
    <div className="w-full">
      <div className="relative flex items-center">
        {hasSiblings && (
          <div
            className={cn(
              "absolute left-0 top-0 w-0.5 bg-violet-500",
              isLast ? "h-1/2" : "h-full",
            )}
          />
        )}
        {hasSiblings && <div className="h-0.5 w-4 bg-violet-500" />}
        <div className="flex h-8 w-max items-center gap-1 rounded-lg bg-success px-2 py-1 text-success">
          {icon}
          <p className="text-sm">{label}</p>
        </div>
      </div>
      <div
        className={cn(
          "mt-1 flex items-center gap-1 text-sm",
          hasSiblings ? "pl-4" : "",
        )}
      >
        {children}
      </div>
    </div>
  </div>
);

export const TriggersTreeUI: React.FC<{
  triggers: TriggersEditorUINode;
  chainId: string;
}> = ({ chainId, triggers }) => {
  const renderNode = React.useCallback(
    (
      current: TriggersEditorUINode,
      props: { isRoot?: boolean; hasSiblings?: boolean; isLast?: boolean },
    ) => {
      if (current.type === RESOLVER_NODE_BALANCE_TAG) {
        return (
          <ItemWrapper
            {...props}
            icon={<BanknotesIcon className="h-4 w-4" />}
            label="Balance"
          >
            {current.resolver && (
              <div className="flex items-center gap-1 text-sm">
                <InlineToken
                  tokenAddress={current.resolver.token.address}
                  chainId={chainId}
                  className="font-semibold"
                />
                <p className="ml-1">
                  <span className="font-semibold">balance</span> of{" "}
                </p>
                <div className="flex items-center gap-1">
                  <InlineAddress
                    address={
                      getAddressFromAddressType(current.resolver.target) ?? ""
                    }
                  />
                </div>
                <p>
                  is{" "}
                  {triggerConditions[current.resolver.condition]?.message ??
                    " "}
                  <span className="font-semibold">
                    {formatTokenUnits(
                      current.resolver.threshold,
                      current.resolver.token.decimals,
                    )}{" "}
                    {current.resolver.token.symbol}
                  </span>
                </p>
              </div>
            )}
          </ItemWrapper>
        );
      }
      if (current.type === RESOLVER_NODE_GAS_PRICE_TAG) {
        return (
          <ItemWrapper
            {...props}
            icon={<GasIcon className="h-4 w-4" />}
            label="Gas Price"
          >
            {current.resolver && (
              <div className="flex items-center gap-1 text-sm">
                <p className="ml-1">
                  <span className="font-semibold">Gas Price</span> is Less Than{" "}
                </p>
                <p>
                  <span className="font-semibold">
                    {formatUnits(current.resolver.amount, 9)} GWEI
                  </span>{" "}
                </p>
              </div>
            )}
          </ItemWrapper>
        );
      }

      // TODO: finish this
      if (current.type === RESOLVER_NODE_ORACLE_PRICE_TAG) {
        return (
          <ItemWrapper
            {...props}
            icon={<CurrencyDollarIcon className="h-4 w-4" />}
            label="Price | Uniswap"
          >
            {current.resolver && (
              <div>
                Price is {triggerConditions[current.resolver.condition].message}{" "}
                <span className="font-semibold">
                  <InlineTokenAmount
                    amount={current.resolver.threshold}
                    tokenAddress={current.resolver.outputToken}
                    chainId={+chainId}
                  />
                  /
                  <InlineTokenSymbol
                    tokenAddress={current.resolver.inputToken}
                    chainId={chainId}
                  />
                </span>
              </div>
            )}
          </ItemWrapper>
        );
      }

      if (current.type === RESOLVER_NODE_ZERO_EX_PRICE_TAG) {
        return (
          <ItemWrapper
            {...props}
            icon={<CurrencyDollarIcon className="h-4 w-4" />}
            label="Price | 0x"
          >
            {!!current.resolver && (
              <div>
                Price is {triggerConditions[current.resolver.condition].message}{" "}
                <span className="font-semibold">
                  <InlineTokenAmount
                    amount={current.resolver.threshold}
                    tokenAddress={current.resolver.inputToken}
                    chainId={+chainId}
                    formatWithDecimals={current.resolver.outputDecimals}
                  />
                  /
                  <InlineTokenSymbol
                    tokenAddress={current.resolver.outputToken}
                    chainId={chainId}
                  />
                </span>
              </div>
            )}
          </ItemWrapper>
        );
      }
      if (current.type === RESOLVER_NODE_LIFI_PRICE_TAG) {
        return (
          <ItemWrapper
            {...props}
            icon={<CurrencyDollarIcon className="h-4 w-4" />}
            label="Price | LiFi"
          >
            {!!current.resolver && (
              <div>
                Price is {triggerConditions[current.resolver.condition].message}{" "}
                <span className="font-semibold">
                  <InlineTokenAmount
                    amount={current.resolver.threshold}
                    tokenAddress={current.resolver.inputToken}
                    chainId={Number(current.resolver.fromChain)}
                  />
                  /
                  <InlineTokenSymbol
                    tokenAddress={current.resolver.outputToken}
                    chainId={current.resolver.toChain}
                  />
                </span>
              </div>
            )}
          </ItemWrapper>
        );
      }

      if (current.type === "operator_resolver_node") {
        return (
          <div
            className={cn("relative w-full", props.isRoot ? "pt-0" : "pt-4")}
          >
            {props.hasSiblings && (
              <div
                className={cn(
                  "absolute top-0 w-0.5 bg-violet-500",
                  props.isLast ? "h-4" : "h-full",
                )}
              />
            )}
            <div className="relative flex w-full items-center">
              {props.hasSiblings && (
                <div
                  className={cn(
                    "absolute top-0 w-0.5 bg-violet-500",
                    props.isLast ? "h-1/2" : "h-full",
                  )}
                />
              )}
              {props.hasSiblings && <div className="h-0.5 w-4 bg-violet-500" />}
              <div
                className={
                  props.isRoot
                    ? "w-full"
                    : "w-full rounded-lg border-2 border-dashed border-violet-500 p-3"
                }
              >
                <div className="relative flex items-center">
                  <div className="absolute top-1/2 h-1/2 w-0.5 bg-violet-500" />
                  <div className="h-0.5 w-4 bg-violet-500" />
                  <div className="h-6 w-max rounded-lg border border-violet-500 bg-violet-100 px-2 py-1">
                    <p className="text-sm leading-none text-violet-500">
                      {current.logicType}
                    </p>
                  </div>
                </div>
                {current.children.map((child, index) =>
                  renderNode(child, {
                    hasSiblings: true,
                    isLast: index === current.children.length - 1,
                  }),
                )}
              </div>
            </div>
          </div>
        );
      }
      return null;
    },
    [chainId],
  );

  return renderNode(triggers, { isRoot: true, hasSiblings: false });
};
