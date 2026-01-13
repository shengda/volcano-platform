import { SelectInput } from "../../ui/components/Select";
import { SUPPORTED_NETWORKS } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const NetworkMultiSelect = ({
  values,
  onValueChange,
  disabled,
}: {
  values: ChainId[];
  onValueChange: (c: ChainId[]) => void;
  className?: string;
  disabled?: boolean;
}) => {
  const options = SUPPORTED_NETWORKS.map((network) => ({
    value: network.chainId,
    label: (
      <div className="flex items-center gap-2xs">
        <img src={network.logoUrl} className="h-5 w-5" />
        {network.name}
      </div>
    ),
  }));

  const handleChange = (selected: string[]) => {
    const chainIds = selected.map((item) => ChainId.ofStringOrThrow(item));
    onValueChange?.(chainIds);
  };

  return (
    <SelectInput
      value={values}
      multiple
      options={options}
      onChange={handleChange}
      disabled={disabled}
      placeholder="Select Networks..."
      showLabel={false}
    />
  );
};
