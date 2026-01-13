import { useOrganizationWallets } from "../../../address-book/hooks/useOrganizationWallets";
import { AdvancedAddressSelect } from "../../../components/AdvancedAddressSelect";
import { TokenAmountInput } from "../../../components/TokenAmountInput";
import { Button } from "../../../components/ui/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/Popover";
import { CompactSafeFieldsFragment } from "../../../gql/generated/graphql";
import { cn } from "../../../lib/utils";
import { useOrganizationSafesWithBalances } from "../../../safes/hooks/useOrganizationSafesWithBalances";
import { Card, Divider } from "../../../ui";
import { IncompatibleNetworksAlert } from "../../../ui";
import { Checkbox } from "../../../ui/components/Checkbox";
import { Tooltip } from "../../../ui/components/Tooltip";
import { titleCase } from "../../../utils";
import {
  AddressType,
  createUnknownExternalAddress,
  getAddressFromAddressType,
} from "../../../utils/addresses";
import { MaxSlippage, SwapDataType } from "./SwapCard";
import { SwapPair, SwapPairSelect } from "./SwapPairSelect";
import {
  BRIDGES,
  EXCHANGES,
  LiFiBridgeKey,
  LiFiExchangeKey,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  LiFiPriority,
  PRIORITY_CHEAPEST,
  PRIORITY_FASTEST,
} from "@fountain/web3-functions/web3-functions/automation-manager/lifi/types";
import {
  ArrowLeftIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { produce } from "immer";
import { useEffect, useMemo, useState } from "react";

export type LiFiSwapDataType = SwapDataType &
  Readonly<{
    pay: SwapDataType["pay"] & {
      chain: ChainId | undefined;
    };
    receive: SwapDataType["receive"] & {
      chain: ChainId | undefined;
    };
    toAddress: Address | undefined;
    toAddressChains: ChainId[];
    fromAddress: Address | undefined;
    priority: LiFiPriority;
    allowExchanges: LiFiExchangeKey[];
    allowBridges: LiFiBridgeKey[];
  }>;

type LiFiSwapSettings = {
  slippage: string;
  priority: LiFiPriority;
  allowExchanges: LiFiExchangeKey[];
  allowBridges: LiFiBridgeKey[];
};

const BridgeSetting = ({
  allowBridges,
  onChange,
}: {
  allowBridges: LiFiBridgeKey[];
  onChange: (allowBridges: LiFiBridgeKey[]) => void;
}) => {
  const bridgeSet = useMemo(() => new Set(allowBridges), [allowBridges]);

  const handleChange = (bridge: LiFiBridgeKey) => {
    if (bridgeSet.has(bridge)) {
      onChange(allowBridges.filter((b) => b !== bridge));
    } else {
      onChange([...allowBridges, bridge]);
    }
  };

  return (
    <Card className="flex max-h-[400px] flex-col gap-4 overflow-y-scroll">
      {BRIDGES.map((bridge) => (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={bridgeSet.has(bridge.lifiKey)}
            onChange={() => handleChange(bridge.lifiKey)}
          />
          <img src={bridge.logoURI} className="h-8 w-8" />
          <p className="text-sm text-headings">{bridge.name}</p>
        </div>
      ))}
    </Card>
  );
};

const ExchangeSetting = ({
  allowExchanges,
  onChange,
}: {
  allowExchanges: LiFiExchangeKey[];
  onChange: (allowExchanges: LiFiExchangeKey[]) => void;
}) => {
  const exchangeSet = useMemo(() => new Set(allowExchanges), [allowExchanges]);

  const handleChange = (exchange: LiFiExchangeKey) => {
    if (exchangeSet.has(exchange)) {
      onChange(allowExchanges.filter((b) => b !== exchange));
    } else {
      onChange([...allowExchanges, exchange]);
    }
  };

  return (
    <Card className="flex max-h-[400px] flex-col gap-4 overflow-y-scroll">
      {EXCHANGES.map((exchange) => (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={exchangeSet.has(exchange.lifiKey)}
            onChange={() => handleChange(exchange.lifiKey)}
          />
          <img src={exchange.logoURI} className="h-8 w-8" />
          <p className="text-sm text-headings">{exchange.name}</p>
        </div>
      ))}
    </Card>
  );
};

const PrioritySetting = ({
  priority,
  onChange,
}: Readonly<{
  priority: LiFiPriority;
  onChange: (priority: LiFiPriority) => void;
}>) => {
  return (
    <Card className="flex items-center justify-between !p-2xs">
      <div className="flex items-center gap-2">
        <p className="font-medium text-headings">Priority</p>
        <Tooltip
          description={
            <p>
              Which kind of route should be preferred.
              <br />
              <strong>Best return:</strong> prioritizes minimizing the cost of
              the transaction.
              <br />
              <strong>Speed:</strong> prioritizes routes with the shortest
              estimated execution time.
            </p>
          }
        >
          <QuestionMarkCircleIcon className="h-4 w-4 fill-icon-brand text-white" />
        </Tooltip>
      </div>
      <div className="flex items-center">
        <Button
          variant="link"
          size="sm"
          onClick={() => onChange(PRIORITY_CHEAPEST)}
          className={priority !== PRIORITY_CHEAPEST ? "text-muted" : ""}
        >
          Best return
        </Button>
        <Button
          variant="link"
          size="sm"
          onClick={() => onChange(PRIORITY_FASTEST)}
          className={priority !== PRIORITY_FASTEST ? "text-muted" : ""}
        >
          Speed
        </Button>
      </div>
    </Card>
  );
};

const Settings = ({
  settings,
  onChange,
}: Readonly<{
  settings: LiFiSwapSettings;
  onChange: (settings: LiFiSwapSettings) => void;
}>) => {
  const [tab, setTab] = useState<"settings" | "exchanges" | "bridges">();

  const handleSlippageChange = (value: string) => {
    onChange({ ...settings, slippage: value });
  };

  const handlePriorityChange = (priority: LiFiPriority) => {
    onChange({ ...settings, priority });
  };

  const handleBridgeChange = (allowBridges: LiFiBridgeKey[]) => {
    onChange({ ...settings, allowBridges });
  };

  const handleExchangeChange = (allowExchanges: LiFiExchangeKey[]) => {
    onChange({ ...settings, allowExchanges });
  };

  return (
    <Popover modal={false} open={tab !== undefined}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-max bg-transparent"
          type="button"
          onClick={() => setTab("settings")}
        >
          <Cog6ToothIcon className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent onInteractOutside={() => setTab(undefined)} asChild>
        <div
          className={cn(
            "flex flex-col p-xs",
            tab === "settings" ? "min-w-[400px]" : "min-w-[300px]",
          )}
        >
          <div className="flex items-center justify-between">
            {tab !== "settings" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTab("settings")}
              >
                <ArrowLeftIcon className="h-6" />
              </Button>
            )}
            <p className="text-lg font-semibold">
              {tab === undefined ? "" : titleCase(tab)}
            </p>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTab(undefined)}
            >
              <XMarkIcon className="h-6" />
            </Button>
          </div>
          {tab === "settings" ? (
            <>
              <PrioritySetting
                priority={settings.priority}
                onChange={handlePriorityChange}
              />
              <Divider className="bg-gray-200" />
              <MaxSlippage
                slippageValue={settings.slippage}
                onChangeSlippage={handleSlippageChange}
                compact
              />
              <Divider className="bg-gray-200" />
              <Card className="flex items-center justify-between !p-2xs">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-headings">Exchanges</p>
                  <Tooltip description="List of exchanges that are allowed to be used for the swap.">
                    <QuestionMarkCircleIcon className="h-4 w-4 fill-icon-brand text-white" />
                  </Tooltip>
                </div>
                <div className="flex items-center">
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setTab("exchanges")}
                  >
                    {`${settings.allowExchanges.length}/${EXCHANGES.length}`}
                  </Button>
                </div>
              </Card>
              <Divider className="bg-gray-200" />
              <Card className="flex items-center justify-between !p-2xs">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-headings">Bridges</p>
                  <Tooltip description="List of bridges that are allowed to be used for the swap.">
                    <QuestionMarkCircleIcon className="h-4 w-4 fill-icon-brand text-white" />
                  </Tooltip>
                </div>
                <div className="flex items-center">
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setTab("bridges")}
                  >
                    {`${settings.allowBridges.length}/${BRIDGES.length}`}
                  </Button>
                </div>
              </Card>
            </>
          ) : tab === "bridges" ? (
            <BridgeSetting
              allowBridges={settings.allowBridges}
              onChange={handleBridgeChange}
            />
          ) : tab === "exchanges" ? (
            <ExchangeSetting
              allowExchanges={settings.allowExchanges}
              onChange={handleExchangeChange}
            />
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const SwapLifi = ({
  swapData,
  leftToolbar,
  onChange,
  incompatibleNetworks,
  isTemplate,
}: Readonly<{
  safe?: CompactSafeFieldsFragment;
  swapData: LiFiSwapDataType;
  showReceiveValue?: boolean;
  leftToolbar?: React.ReactNode;
  onChange: (data: LiFiSwapDataType) => void;
  incompatibleNetworks?: boolean;
  isTemplate?: boolean;
}>) => {
  const { safes } = useOrganizationSafesWithBalances();
  const { wallets: orgWallets } = useOrganizationWallets();

  const toAddress: AddressType | undefined = useMemo(() => {
    if (swapData?.toAddress === undefined) return undefined;

    const wallet = orgWallets?.find(
      (add) => add.address === swapData?.toAddress,
    );
    if (wallet) return wallet;
    const safeAddress = safes?.find(
      (s) => s.safeAddress === swapData?.toAddress,
    );
    if (safeAddress) return safeAddress;

    return createUnknownExternalAddress(swapData?.toAddress);
  }, [orgWallets, safes, swapData?.toAddress]);

  // need to trigger handleAddressChange on initial component render. Otherwise,
  // toAddressChains may be uninitialized.
  useEffect(() => {
    if (toAddress) {
      handleAddressChange(toAddress);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePairSelect = (pair: SwapPair) => {
    onChange?.(
      produce(swapData, (draft) => {
        draft.pay.chain = pair.fromChain;
        draft.receive.chain = pair.toChain;
        draft.pay.asset = pair.inputToken;
        draft.receive.asset = pair.outputToken;
        draft.pay.value = "0";
      }),
    );
  };

  const handleAddressChange = (address: AddressType) => {
    if (!address) return;
    const rawAddress = getAddressFromAddressType(address);
    if (!rawAddress) return;
    let chainIds;
    switch (address.__typename) {
      case "Safe":
        chainIds = [address.chainId];
        break;
      case "InternalWallet":
      case "ExternalWallet":
        chainIds = address.chainIds;
        break;
      default:
        chainIds = [];
    }
    onChange?.(
      produce(swapData, (draft) => {
        draft.toAddress = Address.ofStringOrThrow(rawAddress);
        draft.toAddressChains = chainIds;
      }),
    );
  };

  const handleValueChange = (value: bigint) => {
    onChange?.(
      produce(swapData, (draft) => {
        draft.pay.value = value.toString();
      }),
    );
  };

  const handleSettingsChange = (settings: LiFiSwapSettings) => {
    onChange?.(
      produce(swapData, (draft) => {
        draft.slippage = settings.slippage;
        draft.priority = settings.priority;
        draft.allowExchanges = settings.allowExchanges;
        draft.allowBridges = settings.allowBridges;
      }),
    );
  };

  return (
    <div className="mt-3 flex flex-col gap-3">
      <SwapPairSelect
        pair={{
          fromChain: swapData?.pay.chain,
          toChain: swapData?.receive.chain,
          inputToken: swapData?.pay.asset,
          outputToken: swapData?.receive.asset,
        }}
        onChange={handlePairSelect}
        isTemplate={isTemplate}
      />
      <Divider className="bg-action-disabled" />
      <TokenAmountInput
        label="Send"
        valueBox={{ value: swapData.pay.value?.toString(), unit: "absolute" }}
        token={swapData.pay.asset}
        suffix={swapData.pay.asset?.symbol ?? ""}
        onChange={(e) => handleValueChange(BigInt(e))}
      />
      <AdvancedAddressSelect
        value={toAddress}
        placeholder="Destination Address"
        multiple={false}
        onChange={(...accounts) => handleAddressChange(accounts[0]!)} // fix this
      />
      {incompatibleNetworks && (
        <IncompatibleNetworksAlert safeChainId={swapData.pay.chain} />
      )}
      <Divider className="bg-action-disabled" />
      <div className="flex items-center justify-between">
        {leftToolbar}
        <Settings
          settings={{
            slippage: swapData.slippage,
            priority: swapData.priority,
            allowExchanges: swapData.allowExchanges,
            allowBridges: swapData.allowBridges,
          }}
          onChange={handleSettingsChange}
        />
      </div>
    </div>
  );
};
