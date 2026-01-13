import {
  TransferTokenForm,
  TransferTokenFormBaseProps,
  TransferTokenFormProps,
} from "../../../components/forms/TransferTokenForm";
import { Button } from "../../../components/ui/Button";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import { IncompatibleNetworksAlert } from "../../../ui";
import { TransactionBuilderTransferTask } from "./tasks.types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/24/outline";
import BN from "bignumber.js";
import React, { useMemo, useState } from "react";

export type BaseTransferTaskProps = {
  chainId: ChainId | undefined;
  value?: TransactionBuilderTransferTask["data"];
  disabled?: boolean;
  isAutomation?: boolean;
  onChange?: (value: Required<TransactionBuilderTransferTask>["data"]) => void;
  onDelete?: () => void;
};

export type TransferTaskProps = BaseTransferTaskProps &
  (
    | {
        safe: SafeWithBalanceAndPolicies | undefined;
        isTemplate?: false;
      }
    | {
        safe?: undefined;
        isTemplate: true;
      }
  );

export const TransferTaskForm: React.FC<TransferTaskProps> = ({
  safe,
  chainId,
  value,
  isAutomation,
  disabled,
  onChange,
  onDelete,
  isTemplate,
}) => {
  const [recipient, setRecipient] = useState(value?.recipient);
  const [token, setToken] = useState(value?.token);
  const [amount, setAmount] = useState(value?.amountBN);

  const maxAmount = useMemo(() => {
    if (!safe || !token) return undefined;
    const balance = safe.balances.find(
      (b) => b.asset.contractAddress === token.address,
    );
    if (!balance) return new BN(0);
    return new BN(balance?.assetBalance);
  }, [safe, token]);

  const incompatibleNetworks = useMemo(() => {
    if (!safe || !recipient) return false;
    switch (recipient?.__typename) {
      case "Safe":
        return recipient.chainId !== safe.chainId;
      case "InternalWallet":
      case "ExternalWallet":
        return recipient.chainIds.includes(ChainId.ANY_CHAIN_ID)
          ? false
          : !recipient.chainIds.includes(safe.chainId);
      default:
        return false;
    }
  }, [safe, recipient]);

  const { disableSaving, handleSave } = useMemo(() => {
    if (
      incompatibleNetworks ||
      !recipient ||
      !token ||
      !amount ||
      (!isTemplate &&
        (maxAmount === undefined ||
          (!isAutomation && new BN(amount.toString()).gt(maxAmount))))
    ) {
      return { disableSaving: true };
    }
    return {
      disableSaving: false,
      handleSave: () => onChange?.({ recipient, token, amountBN: amount }),
    };
  }, [
    amount,
    isAutomation,
    maxAmount,
    onChange,
    recipient,
    token,
    incompatibleNetworks,
    isTemplate,
  ]);

  const _props: TransferTokenFormBaseProps = {
    chainId: chainId,
    recipient: recipient,
    token: token,
    amount: amount,
    isAutomation: isAutomation,
    disabled: disabled,
    onChangeAmount: setAmount,
    onChangeToken: setToken,
    onChangeRecipient: setRecipient,
  };

  let props: TransferTokenFormProps;
  if (isTemplate) {
    props = { ..._props, isTemplate: true, safe: undefined };
  } else {
    props = { ..._props, isTemplate: false, safe: safe };
  }

  return (
    <div className="flex flex-col gap-2">
      <TransferTokenForm {...props} />
      {incompatibleNetworks && (
        <IncompatibleNetworksAlert safeChainId={safe?.chainId} />
      )}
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
