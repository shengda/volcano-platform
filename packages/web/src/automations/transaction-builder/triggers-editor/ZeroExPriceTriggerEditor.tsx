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
import { ZeroExIcon } from "../../../ui/assets/ZeroExIcon";
import { formatTokenUnits } from "../../../utils/assets";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import { SupportedTriggerType, triggerConditions } from "./triggers.types";
import {
  Condition,
  ZeroExPriceResolver,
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
  chainId: ChainId | undefined;
  viewOnly?: boolean;
  index: number;
  parentId: string;
  value?: ZeroExPriceResolver;
  onChange?: (id: string, value: ZeroExPriceResolver) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
}>;

export const ZeroExPriceTriggerEditor: FC<Props> = ({
  id,
  index,
  parentId,
  draggable,
  chainId,
  value,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  onChangeTriggerType,
  viewOnly,
}) => {
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided
  const [threshold, setThreshold] = useState(value?.threshold);
  const [condition, setCondition] = useState<Condition>("GreaterThan");
  const [inputTokenAddress, setInputTokenAddress] = useState(value?.inputToken);
  const [outputTokenAddress, setOutputTokenAddress] = useState(
    value?.outputToken,
  );

  const availTokens = useMemo(() => {
    return chainId ? getNetworkByChainId(chainId)?.tokens.tokens : [];
  }, [chainId]);

  const inputToken = availTokens?.find(
    (token) => token.address === inputTokenAddress?.toString(),
  );
  const outputToken = availTokens?.find(
    (token) => token.address === outputTokenAddress?.toString(),
  );

  const { disabled, handleSave } = useMemo(() => {
    if (!threshold || !outputToken || !inputToken || !chainId) {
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
          chainId,
          threshold,
          outputToken: outputToken.address,
          outputDecimals: outputToken.decimals,
          condition: condition,
          inputToken: inputToken.address,
          amount: BigInt(
            new BN(10).pow(new BN(inputToken.decimals)).toString(),
          ),
        });
      },
    };
  }, [threshold, outputToken, inputToken, onChange, id, chainId, condition]);

  const handleSwapToken = () => {
    setInputTokenAddress(outputTokenAddress);
    setOutputTokenAddress(inputTokenAddress);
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
              <ZeroExIcon className="h-4 w-4 fill-[#15803d]" />
              <p className="text-xs font-medium">0x</p>
            </div>
          </div>
        }
      >
        <div className="flex items-center gap-1">
          <p className="text-sm text-body">
            Price is {triggerConditions[value.condition].message}{" "}
            <span className="font-semibold">
              {formatTokenUnits(value.threshold, outputToken?.decimals)}{" "}
            </span>
            {outputToken?.symbol}/{inputToken?.symbol}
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
    inputToken?.symbol,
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
          value="zero_ex_price"
          chainId={chainId}
        />
        <div className="relative flex items-center gap-5">
          <TokensSelect
            label="Input Token"
            multiple={false}
            onChange={(token) =>
              setInputTokenAddress(
                Address.ofStringOrThrow(token?.address ?? ""),
              )
            }
            chainId={chainId}
            value={inputToken}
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
            chainId={chainId}
            value={outputToken}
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
