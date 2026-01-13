import { TokenAmountInput } from "../../../components/TokenAmountInput";
import { Button } from "../../../components/ui/Button";
import { GasIcon } from "../../../ui/assets/GasIcon";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import { GasResolver, SupportedTriggerType } from "./triggers.types";
import { NATIVE_CURRENCY_ADDRESS } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/16/solid";
import { FC, useMemo, useState } from "react";
import { formatUnits } from "viem";

type Props = Readonly<{
  draggable?: boolean;
  id: string;
  index: number;
  chainId: ChainId | undefined;
  viewOnly?: boolean;
  parentId: string;
  value?: GasResolver;
  onChange?: (id: string, value: GasResolver) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
}>;

export const GasTriggerEditor: FC<Props> = ({
  id,
  index,
  viewOnly,
  parentId,
  chainId,
  draggable,
  value,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  onChangeTriggerType,
}) => {
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided
  const [amount, setAmount] = useState(value?.amount);

  const { disabled, handleSave } = useMemo(() => {
    if (!amount) return { disabled: true };

    return {
      disabled: false,
      handleSave: () => {
        setEditing(false);
        onChange?.(id, {
          amount,
        });
      },
    };
  }, [amount, onChange, id]);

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
        header={
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-body">#{index + 1}</p>
            <div className="flex items-center gap-1 rounded-lg bg-success px-2 py-1 text-success">
              <GasIcon className="h-4 w-4" />
              <p className="text-xs font-medium">Gas Price</p>
            </div>
          </div>
        }
      >
        <div className="flex items-center gap-1">
          <p className="text-sm text-body">
            <span className="font-semibold">Total Gas Price</span> is Less Than
            or Equal to{" "}
            <span className="font-semibold">
              {formatUnits(value.amount, 9)} GWEI
            </span>
          </p>
        </div>
      </PreviewCard>
    );
  }, [index, onDelete, id, value]);

  return (
    <DraggablePreviewCard
      id={id}
      index={index}
      viewOnly={viewOnly}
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
          value="gas_price"
          chainId={chainId}
        />
        <TokenAmountInput
          token={{
            symbol: "GWEI",
            address: NATIVE_CURRENCY_ADDRESS,
            decimals: 9,
            name: "WEI",
          }}
          valueBox={{ value: amount?.toString(), unit: "absolute" }}
          onChange={(e) => setAmount(BigInt(e))}
          label="Total Gas Price is Less Than or Equal to"
          showPrice={false}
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
          disabled={disabled || viewOnly}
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
