import { Button } from "../../../components/ui/Button";
import { InputWithLabel } from "../../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { ProtocolSelect } from "../tasks-editor/CollateralManagerTaskForm";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import { SupportedTriggerType, triggerConditions } from "./triggers.types";
import {
  Condition,
  HealthFactorResolver,
  SupportedCollateralManagerProtocols,
} from "@fountain/protocol-sdk/src/automations";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/16/solid";
import { HeartIcon } from "@heroicons/react/24/outline";
import { FC, useState } from "react";

type Props = Readonly<{
  draggable?: boolean;
  id: string;
  index: number;
  parentId: string;
  chainId: ChainId | undefined;
  value?: HealthFactorResolver;
  onChange?: (id: string, value: HealthFactorResolver) => void;
  onDelete?: (id: string) => void;
  viewOnly?: boolean;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
}>;

export const HealthFactorTriggerEditor: FC<Props> = ({
  id,
  index,
  parentId,
  draggable,
  chainId,
  value,
  onChange,
  onDelete,
  onMoveUp,
  viewOnly,
  onMoveDown,
  onChangeTriggerType,
}) => {
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided
  const [healthFactor, setHealthFactor] = useState(value?.healthFactor ?? 1.5);

  const [protocol, setProtocol] =
    useState<SupportedCollateralManagerProtocols>("aave_v3");

  const [condition, setCondition] = useState<Condition>("GreaterThan");

  const showPreview = !editing && value !== undefined;

  const previewContent = (
    <PreviewCard
      viewOnly={viewOnly}
      onDelete={onDelete?.bind(null, id)}
      onEdit={() => setEditing(true)}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-pink-300 px-2 py-1 text-gray-800">
            <HeartIcon className="h-4 w-4" />
            <p className="fill-[#15803d] text-xs font-medium">Health factor</p>
          </div>
        </div>
      }
    >
      <div className="flex items-center gap-1">
        <p className="text-sm text-body">
          Health factor is {triggerConditions[condition].message} {healthFactor}
        </p>
      </div>
    </PreviewCard>
  );

  const handleSave = () => {
    onChange?.(id, {
      healthFactor,
      protocol,
      condition,
    });
    setEditing(false);
  };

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
          value="health_factor"
          chainId={chainId}
        />
        <div className="flex flex-col items-center gap-1">
          <div className="w-full">
            <p className="mb-1 text-xs text-muted">Protocol</p>
            <ProtocolSelect
              selectedProtocol={protocol}
              setSelectedProtocol={setProtocol}
            />
          </div>
        </div>
        <div className="flex flex-row items-center gap-1">
          <Select
            value={condition}
            onValueChange={(v) => setCondition(v as "LessThan" | "GreaterThan")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Condition" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.entries(triggerConditions).map(
                  ([value, { message }]) => (
                    <SelectItem value={value} key={value}>
                      <p>Health factor is {message}</p>
                    </SelectItem>
                  ),
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
          <div className="w-fit min-w-[48px]">
            <InputWithLabel
              value={healthFactor}
              onChange={(e) => setHealthFactor(Number(e.target.value))}
              onKeyDown={(e) => {
                e.key === "Enter" && e.preventDefault();
              }}
              min={0}
              className="h-full"
              type="number"
              label=""
            />
          </div>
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
            onClick={handleSave}
            size="sm"
            type="button"
          >
            <CheckIcon className="h-4 w-4" />
            <span>Save</span>
          </Button>
        </div>
      </div>
    </DraggablePreviewCard>
  );
};
