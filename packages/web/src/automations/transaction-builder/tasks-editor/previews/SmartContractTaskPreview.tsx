import { CustomAbi } from "../../../../gql/generated/graphql";
import { CopyButton } from "../../../../ui/components/CopyButton";
import { truncate } from "../../../../utils";
import { PreviewCard } from "../../PreviewCard";
import { TransactionBuilderSmartContractTask } from "../tasks.types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import React from "react";
import { decodeFunctionData } from "viem";

type Props = {
  index: number;
  data: Required<TransactionBuilderSmartContractTask>["data"];
  onEdit?: () => void;
  viewOnly?: boolean;
  onDelete?: () => void;
  customAbis?: Record<Address, CustomAbi>;
};

const ContractDisplay = ({
  customAbis,
  contractAddress,
}: {
  customAbis?: Record<Address, CustomAbi>;
  contractAddress: Address;
}) => {
  const abiObject = customAbis?.[contractAddress];
  const AddressComponent = (
    <div className="flex items-center gap-2">
      <p className="text-sm font-semibold text-body">
        {truncate(contractAddress)}
      </p>
      <CopyButton content={contractAddress} />
    </div>
  );
  if (abiObject) {
    return (
      <div>
        <p className="mb-0.5 text-xs text-muted">Contract</p>
        <p className="text-sm font-semibold text-body">{abiObject.name}</p>
        {AddressComponent}
      </div>
    );
  }
  return (
    <div>
      <p className="mb-0.5 text-xs text-muted">Contract Address</p>
      {AddressComponent}
    </div>
  );
};

const CallDataDisplay = ({
  callData,
  customAbis,
  contractAddress,
}: {
  callData: string;
  customAbis?: Record<Address, CustomAbi>;
  contractAddress: Address;
}) => {
  const abiObject = customAbis?.[contractAddress];
  let callDataDisplay = callData;
  if (abiObject) {
    const abi = abiObject.abi;
    try {
      const decoded = decodeFunctionData({
        abi: JSON.parse(abi),
        data: callData as `0x${string}`,
      });

      callDataDisplay = decoded.functionName;
    } catch (e) {
      //
    }
  }
  return (
    <div>
      <p className="mb-0.5 text-xs text-muted">Call data</p>
      <p className="w-full overflow-hidden text-ellipsis whitespace-nowrap text-sm">
        {callDataDisplay}
      </p>
    </div>
  );
};

export const SmartContractTaskPreview: React.FC<Props> = ({
  data,
  viewOnly,
  index,
  onEdit,
  onDelete,
  customAbis,
}) => {
  return (
    <PreviewCard
      onEdit={onEdit}
      onDelete={onDelete}
      viewOnly={viewOnly}
      header={
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-body">#{index + 1}</p>
          <div className="flex items-center gap-1 rounded-lg bg-information px-2 py-1 text-information">
            <DocumentTextIcon className="h-3 w-3" />
            <p className="text-xs font-medium">Smart Contract</p>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-2">
        <ContractDisplay
          contractAddress={data.contractAddress}
          customAbis={customAbis}
        />

        <CallDataDisplay
          callData={data.callData}
          customAbis={customAbis}
          contractAddress={data.contractAddress}
        />
      </div>
    </PreviewCard>
  );
};
