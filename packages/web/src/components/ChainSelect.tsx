import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";
import { SUPPORTED_NETWORKS } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

// TODO: rewrite it to be like TokenSelect
export const ChainSelect: React.FC<{
  label?: string;
  value?: ChainId;
  onChange?: (value: ChainId) => void;
}> = ({ value, onChange, label }) => {
  const handleChange = (value: string) => {
    onChange?.(ChainId.ofStringOrThrow(value));
  };

  return (
    <Select value={value?.toString()} onValueChange={handleChange}>
      <SelectTrigger className="h-12">
        <SelectValue placeholder={label ?? "Select chain"} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Chain</SelectLabel>
          {SUPPORTED_NETWORKS.map((network) => (
            <SelectItem
              value={network.chainId.toString()}
              key={network.chainId.toString()}
            >
              <div className="flex  gap-2">
                <img src={network.logoUrl} className="h-6 w-6" />
                <p>{network.name}</p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
