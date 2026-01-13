import { AdvancedAddressSelect } from "../../../components/AdvancedAddressSelect";
import { TokenAmountInput } from "../../../components/TokenAmountInput";
import { TokenLogoWithSymbol } from "../../../components/TokenLogoWithSymbol";
import { TokensSelect } from "../../../components/TokensSelect";
import { Button } from "../../../components/ui/Button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { formatTokenUnits } from "../../../utils/assets";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import {
  AugmentedBalanceResolver,
  SupportedTriggerType,
  triggerConditions,
} from "./triggers.types";
import { Condition } from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  BanknotesIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";

type Props = {
  draggable?: boolean;
  id: string;
  index: number;
  parentId: string;
  chainId: ChainId | undefined;
  value?: AugmentedBalanceResolver;
  onChange?: (id: string, value: AugmentedBalanceResolver) => void;
  onDelete?: (id: string) => void;
  viewOnly?: boolean;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
};

const AddressTypeSelect: React.FC = () => (
  <Select value="address">
    <SelectTrigger>
      <SelectValue placeholder="Select account type" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Account Type</SelectLabel>
        <SelectItem value="address">Wallet Address</SelectItem>
        <SelectItem value="exchange" disabled>
          <div className="flex items-center gap-2">
            <p>Exchange API</p>
            <div className="text-xs">Coming Soon</div>
          </div>
        </SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
);

const ConditionSelect: React.FC<{
  value?: Condition;
  onChange?: (value: Condition) => void;
  asset?: string;
}> = ({ asset, value, onChange }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full overflow-hidden">
        <SelectValue placeholder="Select condition" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Trigger Condition</SelectLabel>
          {Object.entries(triggerConditions).map(
            ([value, { message, sign }]) => (
              <SelectItem value={value} key={value}>
                <p className="w-full overflow-hidden overflow-ellipsis whitespace-nowrap">
                  When{" "}
                  {asset ? (
                    <span className="font-semibold">{asset}</span>
                  ) : (
                    "asset"
                  )}{" "}
                  balance is {message}{" "}
                  <span className="text-xs text-muted">
                    (Balance {sign} Threshold)
                  </span>
                </p>
              </SelectItem>
            ),
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export const BalanceTriggerEditor: React.FC<Props> = ({
  draggable,
  id,
  index,
  chainId,
  value,
  onChange,
  viewOnly,
  onDelete,
  onMoveUp,
  onMoveDown,
  parentId,
  onChangeTriggerType,
}) => {
  const [condition, setCondition] = useState(value?.condition);
  const [target, setTarget] = useState(value?.target);
  const [token, setToken] = useState(value?.token);
  const [threshold, setThreshold] = useState(value?.threshold);
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided

  const { disabled, handleSave } = useMemo(() => {
    if (condition === undefined || !target || !token || !threshold)
      return { disabled: true };

    return {
      disabled: false,
      handleSave: () => {
        setEditing(false);
        onChange?.(id, {
          condition,
          target,
          token,
          threshold,
        });
      },
    };
  }, [condition, id, onChange, target, threshold, token]);

  const previewContent = useMemo(() => {
    if (!value) return null;
    return (
      <PreviewCard
        viewOnly={viewOnly}
        onDelete={onDelete?.bind(null, id)}
        onEdit={() => setEditing(true)}
        header={
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-body">#{index + 1}</p>
            <div className="flex items-center gap-1 rounded-lg bg-success px-2 py-1 text-success">
              <BanknotesIcon className="h-4 w-4" />
              <p className="text-xs font-medium">Balances</p>
            </div>
          </div>
        }
      >
        <div className="flex items-center gap-1">
          <TokenLogoWithSymbol
            token={value.token}
            className="text-sm font-semibold text-body"
          />
          <p className="text-sm text-body">
            <span className="font-semibold">balance</span> of{" "}
            <span className="font-semibold">{target?.name}</span> is{" "}
            {triggerConditions[value.condition].message}{" "}
            <span className="font-semibold">
              {formatTokenUnits(value.threshold, value.token.decimals)}{" "}
              {value.token.symbol}
            </span>
          </p>
        </div>
      </PreviewCard>
    );
  }, [id, index, onDelete, target?.name, value, viewOnly]);

  const showPreview = useMemo(
    () => !editing && value !== undefined,
    [editing, value],
  );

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
          value="balance"
          chainId={chainId}
        />

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="sm:w-1/2">
            <AddressTypeSelect />
          </div>
          <AdvancedAddressSelect
            multiple={false}
            onChange={setTarget}
            placeholder="Address to monitor"
            value={target}
          />
        </div>
        <TokensSelect
          chainId={chainId}
          maxTokens={30}
          label="Asset to monitor"
          onChange={setToken}
          value={token}
          multiple={false}
        />
        <ConditionSelect
          asset={token?.symbol}
          onChange={setCondition}
          value={condition}
        />
        <TokenAmountInput
          onChange={(e) => setThreshold(BigInt(e))}
          token={token}
          valueBox={{ value: threshold?.toString(), unit: "absolute" }}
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
