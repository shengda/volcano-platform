import { ChainSelect } from "../../../components/ChainSelect";
import { TokenPairAmountInput } from "../../../components/TokenPairAmountInput";
import { TokensSelect } from "../../../components/TokensSelect";
import { Button } from "../../../components/ui/Button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { OrganizationSafeWithBalances } from "../../../safes/hooks/useOrganizationSafesWithBalances";
import { LiFiIcon } from "../../../ui/assets/LiFiIcon";
import { formatTokenUnits } from "../../../utils/assets";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import { SupportedTriggerType, triggerConditions } from "./triggers.types";
import { NULL_ADDRESS } from "@fountain/protocol-sdk";
import {
  Condition,
  LiFiPriceResolver,
} from "@fountain/protocol-sdk/src/automations";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowsUpDownIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/16/solid";
import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
import BN from "bignumber.js";
import { FC, useMemo, useState } from "react";

type Props = Readonly<{
  draggable?: boolean;
  id: string;
  index: number;
  parentId: string;
  safe?: OrganizationSafeWithBalances;
  chainId: ChainId | undefined;
  value?: LiFiPriceResolver;
  onChange?: (id: string, value: LiFiPriceResolver) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  viewOnly?: boolean;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
  isTemplate?: boolean;
}>;

export const LiFiPriceTriggerEditor: FC<Props> = ({
  id,
  index,
  parentId,
  draggable,
  value,
  safe,
  chainId,
  viewOnly,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  onChangeTriggerType,
  isTemplate,
}) => {
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided
  const [threshold, setThreshold] = useState(value?.threshold);
  const [condition, setCondition] = useState<Condition>("GreaterThan");
  const [inputTokenAddress, setInputTokenAddress] = useState(value?.inputToken);
  const [outputTokenAddress, setOutputTokenAddress] = useState(
    value?.outputToken,
  );
  const [fromChainId, setFromChain] = useState(value?.fromChain);
  const [toChainId, setToChain] = useState(value?.toChain);

  const inputToken = useMemo(() => {
    if (fromChainId === undefined || inputTokenAddress === undefined) return;
    return getNetworkByChainId(fromChainId)?.tokens.tokens.find(
      (t) => t.address === inputTokenAddress,
    );
  }, [fromChainId, inputTokenAddress]);

  const outputToken = useMemo(() => {
    if (toChainId === undefined || outputTokenAddress === undefined) return;
    return getNetworkByChainId(toChainId)?.tokens.tokens.find(
      (t) => t.address === outputTokenAddress,
    );
  }, [outputTokenAddress, toChainId]);

  const fromChain = useMemo(() => {
    if (fromChainId === undefined) return;
    return getNetworkByChainId(fromChainId);
  }, [fromChainId]);

  const toChain = useMemo(() => {
    if (toChainId === undefined) return;
    return getNetworkByChainId(toChainId);
  }, [toChainId]);

  const { disabled, handleSave } = useMemo(() => {
    if (
      !threshold ||
      (!safe?.safeAddress && !isTemplate) ||
      !outputToken ||
      !inputToken ||
      !fromChainId ||
      !toChainId
    ) {
      return {
        disabled: true,
        handleSave: () => {},
      };
    }

    return {
      disabled: false,
      handleSave: () => {
        setEditing(false);
        onChange?.(id, {
          threshold,
          outputToken: outputToken.address,
          condition: condition,
          inputToken: inputToken.address,
          fromChain: fromChainId,
          toChain: toChainId,
          fromAddress: safe?.safeAddress ?? NULL_ADDRESS, // null as placeholder for templates
          toAddress: safe?.safeAddress ?? NULL_ADDRESS,
          amount: BigInt(
            new BN(10).pow(new BN(inputToken.decimals)).toString(),
          ),
        });
      },
    };
  }, [
    threshold,
    safe?.safeAddress,
    outputToken,
    inputToken,
    fromChainId,
    toChainId,
    onChange,
    id,
    condition,
    isTemplate,
  ]);

  const handleSwapToken = () => {
    setInputTokenAddress(outputTokenAddress);
    setOutputTokenAddress(inputTokenAddress);
    setFromChain(toChainId);
    setToChain(fromChainId);
  };

  const showPreview = useMemo(
    () => !editing && value !== undefined,
    [editing, value],
  );

  const previewContent = useMemo(() => {
    if (!value) return null;
    return (
      <PreviewCard
        onDelete={onDelete?.bind(null, id)}
        onEdit={() => setEditing(true)}
        viewOnly={viewOnly}
        header={
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-body">#{index + 1}</p>
            <div className="flex items-center gap-1 rounded-lg bg-success px-2 py-1 text-success">
              <CurrencyDollarIcon className="h-4 w-4" />
              <p className="text-xs font-medium">Price | </p>
              <LiFiIcon className="h-4 w-4 fill-[#15803d]" />
              <p className="text-xs font-medium">LiFi</p>
            </div>
          </div>
        }
      >
        <div className="flex items-center gap-1">
          <p className="text-sm text-body">
            Price is {triggerConditions[value.condition].message}{" "}
            <span className="font-semibold">
              {formatTokenUnits(value.threshold, outputToken?.decimals)}{" "}
              {`${outputToken?.symbol} (${toChain?.name}) / ${inputToken?.symbol} (${fromChain?.name})`}
            </span>
          </p>
        </div>
      </PreviewCard>
    );
  }, [
    value,
    onDelete,
    id,
    viewOnly,
    index,
    outputToken?.decimals,
    outputToken?.symbol,
    fromChain?.name,
    inputToken?.symbol,
    toChain?.name,
  ]);

  return (
    <DraggablePreviewCard
      id={id}
      index={index}
      dragType={parentId}
      showPreview={showPreview}
      draggable={draggable}
      previewContent={previewContent}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      className={
        !showPreview
          ? "grid w-full gap-3 rounded-xl border border-information bg-alert-information p-4"
          : "flex w-full rounded-xl border border-primary"
      }
    >
      <div className="grid w-full gap-2 border-b border-action-disabled pb-3">
        <TriggerTypeSelect
          onChange={(v) => onChangeTriggerType?.(id, v)}
          value="lifi_price"
          chainId={chainId}
        />

        <div className="flex items-center justify-between gap-2">
          <ChainSelect
            label="From Chain"
            value={fromChainId}
            onChange={(v) => setFromChain(v)}
          />
          <ChainSelect
            label="To Chain"
            value={toChainId}
            onChange={(v) => setToChain(v)}
          />
        </div>

        <div className="relative flex items-center gap-5">
          <TokensSelect
            label="Input Token"
            multiple={false}
            onChange={(token) =>
              setInputTokenAddress(
                Address.ofStringOrThrow(token?.address ?? ""),
              )
            }
            chainId={fromChainId}
            value={inputToken}
            disabled={!fromChainId}
          />
          <Button
            size="sm"
            icon={<ArrowsUpDownIcon className="h-3.5 w-3.5 rotate-90" />}
            type="button"
            onClick={handleSwapToken}
            disabled={!inputToken || !outputToken}
            className="absolute left-1/2 z-10 h-7 w-7 -translate-x-1/2 transform rounded-full p-0"
          />
          <TokensSelect
            label="Output Token"
            multiple={false}
            onChange={(token) =>
              setOutputTokenAddress(
                Address.ofStringOrThrow(token?.address ?? ""),
              )
            }
            chainId={toChainId}
            value={outputToken}
            disabled={!toChainId}
          />
        </div>
        <Select
          value={condition}
          onValueChange={(v) => setCondition(v as "LessThan" | "GreaterThan")}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Condition" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(triggerConditions).map(([value, { message }]) => (
                <SelectItem value={value} key={value}>
                  <p>Price is {message}</p>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <TokenPairAmountInput
          onChange={setThreshold}
          value={threshold}
          baseToken={outputToken}
          quoteToken={inputToken}
          label="Price"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={() => onDelete?.(id)}
          size="sm"
          type="button"
          variant="destructive"
        >
          <TrashIcon className="h-4 w-4" />
          <span>Delete</span>
        </Button>
        <Button
          className="gap-2"
          disabled={disabled}
          onClick={handleSave}
          size="sm"
          type="button"
        >
          <CheckIcon className="h-4 w-4" />
          <span>Save</span>
        </Button>
      </div>
    </DraggablePreviewCard>
  );
};
