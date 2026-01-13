import { AdvancedAddressSelect } from "../../../components/AdvancedAddressSelect";
import { TokensSelect } from "../../../components/TokensSelect";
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
import { SplitterIndividualRecipient, SplitterValueInput } from "./tasks.types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  CheckIcon,
  PlusIcon,
  TrashIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import React, { useMemo, useState } from "react";

type Props = {
  chainId: ChainId | undefined;
  data?: SplitterIndividualRecipient[];
  disabled?: boolean;
  onChange?: (value: SplitterIndividualRecipient[]) => void;
  onDelete?: () => void;
};

type SplitterValueInputMod = Pick<SplitterValueInput, "type"> & {
  value: string | undefined;
};

type SplitterIndividualRecipientMod = Partial<
  Pick<SplitterIndividualRecipient, "recipient" | "token">
> & {
  transferAmount: SplitterValueInputMod;
  transactionCharge: SplitterValueInputMod;
  carryCharge: SplitterValueInputMod;
};

type InputOnChange = (value: {
  value: string | undefined;
  type: "raw" | "percentage" | "fraction";
}) => void;

type InputAmountProps =
  | {
      value: string | undefined;
      type: "percentage";
      onChange: InputOnChange;
      assetSymbol: string | undefined;
    }
  | {
      value: string | undefined;
      type: "raw";
      onChange: InputOnChange;
      assetSymbol: string | undefined;
    }
  | {
      value: string | undefined;
      type: "fraction";
      onChange: InputOnChange;
      assetSymbol: string | undefined;
    };

const InputAmount = ({
  value,
  type,
  assetSymbol,
  onChange,
  label,
  options,
  tokenDecimals,
}: InputAmountProps & {
  options?: ("percentage" | "raw" | "fraction")[];
  label?: "Amount" | "Carry" | "Charge";
  tokenDecimals: number;
}) => {
  const disabled = !tokenDecimals;
  return (
    <div className="flex flex-row items-center gap-1">
      <InputWithLabel
        disabled={disabled}
        label={label ?? ""}
        className="w-full px-2"
        value={value}
        onChange={(e) => {
          if (type !== "fraction" && isNaN(Number(e.target.value))) {
            return;
          }
          if (type === "percentage") {
            if (Number(e.target.value) > 100) return;
          }
          onChange({ value: e.target.value, type });
        }}
        suffix={
          <Select
            value={type}
            onValueChange={(newVal) =>
              onChange({
                value: "0",
                type: newVal as "raw" | "percentage" | "fraction",
              })
            }
            disabled={disabled}
          >
            <SelectTrigger className="m-0 h-auto border-none p-0">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {(!options || options.includes("percentage")) && (
                  <SelectItem value="percentage">%</SelectItem>
                )}
                {(!options || options.includes("raw")) && (
                  <SelectItem value="raw">{assetSymbol ?? "Asset"}</SelectItem>
                )}
                {(!options || options.includes("fraction")) && (
                  <SelectItem value="fraction">Fraction</SelectItem>
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
};

export const SplitterTaskForm: React.FC<Props> = ({
  chainId,
  data,
  disabled,
  onChange,
  onDelete,
}) => {
  const initValue = data ?? [
    {
      recipient: undefined,
      token: undefined,
      transferAmount: {
        value: "0",
        type: "percentage",
      } satisfies SplitterValueInput,
      transactionCharge: {
        value: "0",
        type: "raw",
      } satisfies SplitterValueInput,
      carryCharge: {
        value: "0",
        type: "percentage",
      } satisfies SplitterValueInput,
    } satisfies SplitterIndividualRecipientMod,
  ];

  const [recipients, setRecipients] =
    useState<SplitterIndividualRecipientMod[]>(initValue);

  const isEmptyValue = (recipient: SplitterIndividualRecipientMod) =>
    !recipient.transferAmount?.value || recipient.transferAmount.value === "0";

  const disableSaving = useMemo(() => {
    if (!recipients.length) return true;
    return recipients.some(
      (recipient) =>
        !recipient.recipient || !recipient.token || isEmptyValue(recipient),
    );
  }, [recipients]);

  const isEmptyRecipient = (
    recipient: SplitterIndividualRecipientMod,
  ): recipient is SplitterIndividualRecipient =>
    !!recipient.recipient && !!recipient?.token && !isEmptyValue(recipient);

  const handleSave = () => {
    if (!recipients.length) return;
    if (disableSaving) return;
    const formattedData = recipients
      .filter(isEmptyRecipient)
      .map((recipient) => {
        return {
          recipient: recipient.recipient,
          transferAmount: recipient.transferAmount!,
          transactionCharge: recipient.transactionCharge!,
          carryCharge: recipient.carryCharge!,
          token: recipient.token,
        };
      });
    onChange?.(formattedData);
  };

  return (
    <div className="flex flex-col gap-2">
      {recipients.map((recipient, index) => (
        <div className="flex w-full flex-row items-center gap-1" key={index}>
          <div className="w-[60%]">
            <AdvancedAddressSelect
              multiple={false}
              className="border-primary"
              value={recipient.recipient}
              onChange={(recipient) => {
                const newRecipients = [...recipients];
                newRecipients[index]!.recipient = recipient;
                setRecipients(newRecipients);
              }}
              hideAddress
              filter={(a) => !(a.__typename === "Safe")}
            />
          </div>
          <div className="min-w-[100px]">
            <TokensSelect
              chainId={chainId}
              maxTokens={30}
              placeholder="Asset"
              label="Asset"
              selectClassName={recipient.token ? "pl-0" : undefined}
              onChange={(token) => {
                const newRecipients = [...recipients];
                newRecipients[index]!.token = token;
                setRecipients(newRecipients);
              }}
              value={recipient?.token}
              multiple={false}
            />
          </div>
          <InputAmount
            value={recipient.transferAmount?.value}
            assetSymbol={recipient?.token?.symbol}
            tokenDecimals={recipient?.token?.decimals ?? 0}
            label="Amount"
            type={recipient.transferAmount!.type!} // TODO check in on this
            onChange={(value) => {
              const newRecipients = [...recipients];
              newRecipients[index]!.transferAmount = {
                value: value.value!,
                type: value.type!,
              };
              setRecipients(newRecipients);
            }}
          />
          <InputAmount
            value={recipient.carryCharge!.value!} // T
            assetSymbol={recipient.token?.symbol}
            tokenDecimals={recipient?.token?.decimals ?? 0}
            label="Carry"
            type={recipient.carryCharge!.type!}
            onChange={(value) => {
              const newRecipients = [...recipients];
              newRecipients[index]!.carryCharge = {
                value: value.value!,
                type: value.type!,
              };
              setRecipients(newRecipients);
            }}
            options={["percentage", "fraction"]}
          />
          <InputAmount
            value={recipient.transactionCharge?.value}
            assetSymbol={recipient.token?.symbol}
            label="Charge"
            tokenDecimals={recipient?.token?.decimals ?? 0}
            type={recipient.transactionCharge.type}
            onChange={(value) => {
              const newRecipients = [...recipients];
              newRecipients[index]!.transactionCharge = {
                value: value.value!,
                type: value.type!,
              };
              setRecipients(newRecipients);
            }}
            options={["raw"]}
          />
          <XCircleIcon
            className="h-12 w-12 cursor-pointer text-error"
            onClick={() => {
              const newRecipients = recipients.filter(
                (_curr, i) => i !== index,
              );
              setRecipients(newRecipients);
            }}
          />
        </div>
      ))}
      <Button
        className="gap-2"
        onClick={() => {
          const newRecipients = [...recipients];
          newRecipients.push({
            recipient: undefined,
            token: undefined,
            transferAmount: {
              value: "0",
              type: "percentage",
            },
            transactionCharge: {
              value: "0",
              type: "raw",
            },
            carryCharge: {
              value: "0",
              type: "percentage",
            },
          });
          setRecipients(newRecipients);
        }}
        size="sm"
        type="button"
      >
        <PlusIcon className="h-4 w-4" />
        <span>Add</span>
      </Button>
      <div className="mt-4 flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={onDelete}
          size="sm"
          type="button"
          variant="destructive"
          disabled={disabled}
        >
          <TrashIcon className="h-4 w-4" />
          <span>Delete</span>
        </Button>
        <Button
          className="gap-2"
          disabled={disableSaving || disabled}
          onClick={handleSave}
          size="sm"
          type="button"
        >
          <CheckIcon className="h-4 w-4" />
          <span>Save</span>
        </Button>
      </div>
    </div>
  );
};
