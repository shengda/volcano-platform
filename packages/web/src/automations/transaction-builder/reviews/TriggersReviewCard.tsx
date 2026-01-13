import { GasIcon } from "../../../ui/assets/GasIcon";
import { LiFiIcon } from "../../../ui/assets/LiFiIcon";
import { UniswapIcon } from "../../../ui/assets/UniswapIcon";
import { ZeroExIcon } from "../../../ui/assets/ZeroExIcon";
import { TriggersEditorUINode } from "../triggers-editor/triggers.types";
import {
  RESOLVER_NODE_HEALTH_FACTOR_TAG,
  RESOLVER_NODE_RECEIVED_RECENTLY_TAG,
} from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import {
  BanknotesIcon,
  ClockIcon,
  CurrencyDollarIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";
import React, { useMemo } from "react";

const extractTriggerTypes = (
  triggers: TriggersEditorUINode,
): TriggersEditorUINode["type"][] => {
  if (triggers.type === "operator_resolver_node") {
    return triggers.children.flatMap((child) => extractTriggerTypes(child));
  }

  return [triggers.type];
};

type Props = {
  triggers: TriggersEditorUINode;
};

export const TriggersReviewCard: React.FC<Props> = ({ triggers }) => {
  const triggerTypes = useMemo(() => extractTriggerTypes(triggers), [triggers]);

  const hasBalanceTrigger = useMemo(() => {
    return triggerTypes.includes("balance_resolver_node");
  }, [triggerTypes]);

  const hasGasPriceTrigger = useMemo(() => {
    return triggerTypes.includes("gas_price_resolver_node");
  }, [triggerTypes]);

  const hasOraclePriceTrigger = useMemo(() => {
    return triggerTypes.includes("oracle_price_resolver_node");
  }, [triggerTypes]);

  const hasLiFiPriceTrigger = useMemo(() => {
    return triggerTypes.includes("lifi_price_resolver_node");
  }, [triggerTypes]);

  const hasZeroExPriceTrigger = useMemo(() => {
    return triggerTypes.includes("zero_ex_price_resolver_node");
  }, [triggerTypes]);
  const hasHealthFactorTrigger = useMemo(() => {
    return triggerTypes.includes(RESOLVER_NODE_HEALTH_FACTOR_TAG);
  }, [triggerTypes]);
  const hasReceivedRecentlyTrigger = useMemo(() => {
    return triggerTypes.includes(RESOLVER_NODE_RECEIVED_RECENTLY_TAG);
  }, [triggerTypes]);

  if (triggerTypes.length === 0) return null;

  return (
    <div className="flex w-full items-center justify-between gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
      <p className="font-medium text-headings">Triggers</p>
      <div className="flex items-center justify-end gap-2">
        {hasBalanceTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <BanknotesIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Balances</p>
          </div>
        )}
        {hasGasPriceTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <GasIcon className="h-5 w-5" />
            <p className="text-sm font-medium">Gas Price</p>
          </div>
        )}
        {hasHealthFactorTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <HeartIcon className="h-4 w-4" />
            <p className="text-sm text-body">Health factor</p>
          </div>
        )}
        {hasReceivedRecentlyTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <ClockIcon className="h-4 w-4" />
            <p className="text-sm text-body">Received recently</p>
          </div>
        )}
        {hasOraclePriceTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <CurrencyDollarIcon className="h-4 w-4" />
            <p>Prices | </p>
            <UniswapIcon />
            <p className="text-sm text-body">Uniswap</p>
          </div>
        )}
        {hasLiFiPriceTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <CurrencyDollarIcon className="h-4 w-4" />
            <p>Prices | </p>
            <LiFiIcon />
            <p className="text-sm text-body">LiFi</p>
          </div>
        )}
        {hasZeroExPriceTrigger && (
          <div className="flex items-center gap-2 rounded-md bg-success px-2 py-1 text-success">
            <CurrencyDollarIcon className="h-4 w-4" />
            <p>Prices | </p>
            <ZeroExIcon />
            <p className="text-sm text-body">0x</p>
          </div>
        )}
      </div>
    </div>
  );
};
