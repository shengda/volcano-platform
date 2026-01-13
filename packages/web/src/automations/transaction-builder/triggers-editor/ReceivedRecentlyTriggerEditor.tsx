import {
  AddressAndName,
  AdvancedAddressSelect,
} from "../../../components/AdvancedAddressSelect";
import { TokenLogoWithSymbol } from "../../../components/TokenLogoWithSymbol";
import { Button } from "../../../components/ui/Button";
import { displayDuration } from "../../../lib/utils";
import { InputCard } from "../../../transactions/components/swaps/InputCard";
import {
  AddressType,
  getAddressFromAddressType,
} from "../../../utils/addresses";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { DurationEditor } from "../DurationEditor";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import {
  AugmentedReceivedRecentlyResolver,
  SupportedTriggerType,
} from "./triggers.types";
import {
  NATIVE_CURRENCY_ADDRESS,
  TokenBasicInfo,
} from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/16/solid";
import { ClockIcon } from "@heroicons/react/24/outline";
import BN from "bignumber.js";
import { FC, useState } from "react";

type Props = Readonly<{
  draggable?: boolean;
  id: string;
  index: number;
  parentId: string;
  chainId: ChainId | undefined;
  value?: AugmentedReceivedRecentlyResolver;
  onChange?: (id: string, value: AugmentedReceivedRecentlyResolver) => void;
  onDelete?: (id: string) => void;
  viewOnly?: boolean;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
}>;

export const ReceivedRecentlyTriggerEditor: FC<Props> = ({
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
  const [token, setToken] = useState<TokenBasicInfo | undefined>(value?.token);
  const [amount, setAmount] = useState<bigint | undefined>(value?.amount);
  const [receiver, setReceiver] = useState<AddressType | undefined>(
    value?.receiver,
  );
  const [sinceTimeInMs, setSinceTimeInMs] = useState<number | undefined>(
    value?.sinceTimeInMs ?? 1_000 * 60 * 60 * 24,
  );

  const showPreview = !editing && value !== undefined;
  const disabled = !token || !receiver || !amount || !sinceTimeInMs;
  const previewContent = !disabled && (
    <PreviewCard
      viewOnly={viewOnly}
      onDelete={onDelete?.bind(null, id)}
      onEdit={() => setEditing(true)}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg border px-2 py-1 text-gray-800">
            <ClockIcon className="h-4 w-4" />
            <p className="text-xs font-medium">Received recently</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-row items-center gap-1">
        <AddressAndName
          name={receiver.name}
          address={getAddressFromAddressType(receiver)}
        />
        <p className="text-sm text-body">
          received{" "}
          {new BN(amount.toString()).shiftedBy(-token.decimals).toString()}{" "}
        </p>
        {<TokenLogoWithSymbol token={token} />}
        <p className="text-sm text-body">
          in past {displayDuration({ durationInMs: sinceTimeInMs, prefix: "" })}
        </p>
      </div>
    </PreviewCard>
  );

  const handleSave = () => {
    if (disabled) {
      return;
    }
    onChange?.(id, {
      token,
      receiver,
      amount,
      sinceTimeInMs,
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
          value="received_recently"
          chainId={chainId}
        />
        <div className="flex flex-col items-center gap-1">
          <AdvancedAddressSelect
            multiple={false}
            onChange={setReceiver}
            placeholder="Receiver"
            value={receiver}
          />
          <p className="text-sm">received</p>
          <InputCard
            title={undefined}
            enabledUnits={["absolute"]}
            type="input"
            typeToSync={undefined}
            unit="absolute"
            onChangeUnit={() => {}}
            chainId={chainId ?? ChainId.ETH_MAINNET}
            onChangeAsset={setToken}
            // ETH not supported for received recently due to not being able to filter logs on value
            tokenFilter={(token) => token.address !== NATIVE_CURRENCY_ADDRESS}
            calculateNewSwapData={(e) => setAmount(e ? BigInt(e) : undefined)}
            value={amount?.toString()}
            selectedAsset={token}
          />

          <p className="text-sm">in past</p>
          <DurationEditor
            onUpdateDuration={setSinceTimeInMs}
            durationInMs={sinceTimeInMs}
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
            onClick={handleSave}
            size="sm"
            disabled={disabled}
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
