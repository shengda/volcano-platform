import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { SUPPORTED_NETWORKS } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const NetworkSelect = ({
  value,
  onValueChange,
  disabled,
}: {
  value: ChainId | undefined;
  onValueChange?: (c: ChainId | undefined) => void;
  disabled?: boolean;
}) => {
  const handleChange = (chainId: string | undefined) => {
    if (chainId) {
      const _chainId = ChainId.ofInt(BigInt(chainId));
      onValueChange?.(_chainId);
      return;
    }

    onValueChange?.(undefined);
  };
  return (
    <Select
      value={value?.toString()}
      onValueChange={handleChange}
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select a Network" />
      </SelectTrigger>
      <SelectContent className="max-h-52">
        <SelectGroup>
          {SUPPORTED_NETWORKS.map((network) => (
            <SelectItem
              key={network.chainId}
              value={String(network.chainId)}
              className="flex items-center gap-2"
            >
              <div className="flex items-center gap-2">
                <img
                  src={network.logoUrl}
                  className="size-4"
                  alt={network.name}
                />
                <p className="text-body">{network.name}</p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
