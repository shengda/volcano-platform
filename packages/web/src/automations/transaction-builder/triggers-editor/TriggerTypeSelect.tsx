import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { LiFiIcon } from "../../../ui/assets/LiFiIcon";
import { UniswapIcon } from "../../../ui/assets/UniswapIcon";
import { ZeroExIcon } from "../../../ui/assets/ZeroExIcon";
import { SupportedTriggerType } from "./triggers.types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  BanknotesIcon,
  ClockIcon,
  CurrencyDollarIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";

export const TriggerTypeSelect: React.FC<{
  value?: SupportedTriggerType;
  onChange?: (value: SupportedTriggerType) => void;
  chainId?: ChainId;
}> = ({ value, onChange, chainId }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-12">
        <SelectValue placeholder="Select trigger type" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Trigger Type</SelectLabel>
          <SelectItem value="balance">
            <div className="flex items-center gap-2">
              <BanknotesIcon className="h-4 w-4" />
              <p>Balances</p>
            </div>
          </SelectItem>
          {chainId === ChainId.ETH_SEPOLIA && (
            <SelectItem value="oracle_price">
              <div className="flex items-center gap-2">
                <CurrencyDollarIcon className="h-4 w-4" />
                <p>Prices | </p>
                <UniswapIcon />
                <p className="text-sm">Uniswap (Sepolia only)</p>
              </div>
            </SelectItem>
          )}
          <SelectItem value="health_factor">
            <div className="flex items-center gap-2">
              <HeartIcon className="h-4 w-4" />
              <p>Health Factor</p>
            </div>
          </SelectItem>
          <SelectItem value="received_recently">
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4" />
              <p>Received Recently</p>
            </div>
          </SelectItem>
          <SelectItem value="zero_ex_price">
            <div className="flex items-center gap-2">
              <CurrencyDollarIcon className="h-4 w-4" />
              <p>Prices | </p>
              <ZeroExIcon />
              <p className="text-sm">0x</p>
            </div>
          </SelectItem>
          <SelectItem value="lifi_price">
            <div className="flex items-center gap-2">
              <CurrencyDollarIcon className="h-4 w-4" />
              <p>Prices | </p>
              <LiFiIcon />
              <p className="text-sm">LiFi</p>
            </div>
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
