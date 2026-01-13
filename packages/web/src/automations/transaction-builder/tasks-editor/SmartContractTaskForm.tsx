import {
  SmartContractCallForm,
  SmartContractCallFormBaseProps,
  SmartContractCallFormProps,
} from "../../../components/forms/SmartContractCallForm";
import { Button } from "../../../components/ui/Button";
import { CustomAbi } from "../../../gql/generated/graphql";
import { SafeWithBalanceAndPolicies } from "../../../safes/types";
import {
  CustomAbiType,
  useCustomSmartContractsAbis,
} from "../../../transactions/hooks/useCustomSmartContractsAbis";
import { CenteredSpinner } from "../../../ui/components/CenteredSpinner";
import { TransactionBuilderSmartContractTask } from "./tasks.types";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { Operation, UserSafeRoleType } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon, TrashIcon } from "@heroicons/react/24/outline";
import React, { useMemo, useState } from "react";

export type SmartContractBaseProps = {
  chainId: ChainId | undefined;
  value?: TransactionBuilderSmartContractTask["data"];
  newCustomAbis?: Record<Address, CustomAbi>;
  onDelete?: () => void;
  onChange?: (
    value: Required<TransactionBuilderSmartContractTask>["data"],
  ) => void;
  onNewCustomAbi: (abi: CustomAbi) => void;
};

export type SmartContractPropsWrapper = SmartContractBaseProps &
  (
    | {
        isTemplate?: false;
        safe: SafeWithBalanceAndPolicies | undefined;
        userSafeRoles: UserSafeRoleType[];
      }
    | {
        isTemplate: true;
        safe?: undefined;
        userSafeRoles: undefined;
      }
  );

type SmartContractProps = SmartContractPropsWrapper & {
  selectedAbiInitialValue?: CustomAbi;
  existingAbis: CustomAbiType[];
};

export const SmartContractTaskFormWrapper: React.FC<
  SmartContractPropsWrapper
> = ({
  safe,
  chainId,
  value,
  userSafeRoles,
  onChange,
  onDelete,
  onNewCustomAbi,
  newCustomAbis,
  isTemplate,
}) => {
  const { data: existingAbisData, loading: isLoadingAbis } =
    useCustomSmartContractsAbis(chainId);

  const abiFinder = (testAbi: CustomAbi) =>
    testAbi.contractAddress === value?.contractAddress;

  const selectedAbiInitialValue = value
    ? existingAbisData?.customAbis.find(abiFinder) ||
      Object.values(newCustomAbis ?? {})?.find(abiFinder)
    : undefined;

  if (isLoadingAbis) {
    return <CenteredSpinner />;
  }

  const _props: SmartContractBaseProps = {
    chainId: chainId,
    value: value,
    onChange: onChange,
    onDelete: onDelete,
    onNewCustomAbi: onNewCustomAbi,
    newCustomAbis: newCustomAbis,
  };
  let props: SmartContractProps;
  if (isTemplate) {
    props = {
      ..._props,
      isTemplate: true,
      safe: undefined,
      userSafeRoles: undefined,
      selectedAbiInitialValue,
      existingAbis: requireNotNullish(existingAbisData).customAbis,
    };
  } else {
    props = {
      ..._props,
      isTemplate: false,
      safe: safe,
      userSafeRoles: userSafeRoles,
      selectedAbiInitialValue,
      existingAbis: requireNotNullish(existingAbisData).customAbis,
    };
  }

  return <SmartContractTaskForm {...props} />;
};

const SmartContractTaskForm: React.FC<SmartContractProps> = ({
  safe,
  chainId,
  value,
  userSafeRoles,
  onChange,
  onDelete,
  selectedAbiInitialValue,
  existingAbis,
  onNewCustomAbi,
  isTemplate,
}) => {
  const [callData, setCallData] = useState<`0x${string}` | undefined>(
    value?.callData,
  );
  const [txValue, setTxValue] = useState<bigint | undefined>(
    value?.value ?? 0n,
  );
  const [selectedAbi, setSelectedAbi] = useState<CustomAbi | undefined>(
    selectedAbiInitialValue,
  );
  const [operation, setOperation] = useState<Operation>(
    value?.operation ?? Operation.Call,
  );

  const { disabled, handleSave } = useMemo(() => {
    if (
      txValue === undefined ||
      !callData ||
      !selectedAbi?.contractAddress ||
      !chainId ||
      (!safe && !isTemplate)
    )
      return { disabled: true };

    return {
      disabled: false,
      handleSave: () => {
        const existsAbi = existingAbis?.some(
          (c) => c.contractAddress === selectedAbi.contractAddress,
        );
        if (!existsAbi) {
          onNewCustomAbi({
            abi: selectedAbi.abi ?? "",
            contractAddress: selectedAbi.contractAddress,
            name: selectedAbi.name ?? "",
            chainId,
          });
        }
        onChange?.({
          callData,
          contractAddress: selectedAbi.contractAddress,
          value: txValue,
          operation,
        });
      },
    };
  }, [
    callData,
    selectedAbi?.contractAddress,
    selectedAbi?.abi,
    selectedAbi?.name,
    txValue,
    safe,
    existingAbis,
    onChange,
    chainId,
    isTemplate,
    operation,
    onNewCustomAbi,
  ]);

  const _props: SmartContractCallFormBaseProps = {
    chainId: chainId,
    selectedAbi: selectedAbi,
    operation,
    txValue: txValue,
    disabled: !safe && !isTemplate,
    onChangeCallData: setCallData,
    onChangeTxValue: setTxValue,
    onChangeSelectedAbi: setSelectedAbi,
    onChangeOperation: setOperation,
    initialCallData: callData,
  };

  let props: SmartContractCallFormProps;
  if (isTemplate) {
    props = {
      ..._props,
      isTemplate: true,
      safe: undefined,
      userSafeRoles: undefined,
    };
  } else {
    props = {
      ..._props,
      isTemplate: false,
      safe: safe,
      userSafeRoles: userSafeRoles,
    };
  }

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      <SmartContractCallForm {...props} />
      <div className="mt-2 flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={onDelete}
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
    </div>
  );
};
