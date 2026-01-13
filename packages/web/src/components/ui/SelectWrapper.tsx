import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./Select";
import * as React from "react";

export const SelectWrapperV2 = <T extends string>({
  value,
  onChange,
  disabled,
  options,
  SelectRenders,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  options: T[];
  SelectRenders: Record<T, React.ReactNode>;
  className?: string;
}) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger disabled={disabled} className={className}>
        <SelectValue placeholder="Select Condition" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((value) => (
            <SelectItem value={value} key={value}>
              {SelectRenders[value]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
