import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../components/ui/Command";
import { Input } from "../../components/ui/Input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/Popover";
import { CustomAbi } from "../../gql/generated/graphql";
import { cn } from "../../lib/utils";
import { MAX_NAME_LENGTH } from "../../ui";
import { useCustomSmartContractsAbis } from "../hooks/useCustomSmartContractsAbis";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { XMarkIcon } from "@heroicons/react/16/solid";
import { isAddress } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

export const CustomAbisSelector = ({
  value,
  disabled,
  className,
  onChange,
  readonly = true,
  filter,
  chainId,
}: Readonly<{
  value?: CustomAbi;
  disabled?: boolean;
  className?: string;
  readonly?: boolean;
  chainId?: ChainId;
  onChange?: (value: CustomAbi | undefined) => void;
  filter?: (value: CustomAbi) => boolean;
}>) => {
  const queryInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [mouseInPopoverContent, setMouseInPopoverContent] = useState(false);
  const [open, setOpen] = useState(false);

  const { data } = useCustomSmartContractsAbis(chainId);

  const onSelect = useCallback(
    (value: string) => {
      const selected = data?.customAbis.find(
        (item) => item.contractAddress === value,
      );
      if (selected) {
        onChange?.(selected);
        setOpen(false);
      }
    },
    [data, onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const input = queryInputRef.current;
      if (input) {
        if (e.key === "Delete" || e.key === "Backspace") {
          if (input.value === "") {
            onChange?.(undefined);
          }
        }
        // This is not a default behaviour of the <input /> field
        if (e.key === "Escape") {
          input.blur();
        }
      }
    },
    [onChange],
  );

  useEffect(() => {
    if (!open && mouseInPopoverContent) setMouseInPopoverContent(false);
  }, [mouseInPopoverContent, open]);

  const isValidAddress = useMemo(() => {
    if (!value) return false;
    return isAddress(value.contractAddress);
  }, [value]);

  useEffect(() => {
    if (isValidAddress) {
      setOpen(false);
    }
  }, [isValidAddress]);

  const onQueryChange = useCallback(
    (value: string) => {
      const val = value.trim() === "" ? "" : value;
      setQuery(val);
      onChange?.({
        contractAddress: val as Address,
        abi: "",
        name: "",
        chainId: ChainId.ANY_CHAIN_ID,
      });
    },
    [onChange],
  );

  const isNewContract = useMemo(() => {
    if (readonly) return false;
    else if (!value) return true;
    return !data?.customAbis.find(
      (item) => item.contractAddress === value.contractAddress,
    );
  }, [data?.customAbis, value, readonly]);

  return (
    <div className="flex flex-col gap-2">
      <Command onKeyDown={handleKeyDown} shouldFilter={false}>
        <Popover modal={false} open={open}>
          <PopoverTrigger asChild>
            <div
              className={twMerge(
                "flex min-h-12 w-full flex-1 items-center justify-between rounded-md border bg-primary p-2 pr-3",
                disabled
                  ? "!cursor-not-allowed !bg-disabled"
                  : "cursor-pointer",
                !isValidAddress && value && "!border-error",
                className,
              )}
              onClick={() => queryInputRef.current?.focus()}
            >
              <div className="flex w-full gap-1">
                {value && isValidAddress ? (
                  <div className="flex w-full items-center gap-2xs text-nowrap">
                    {value.name && (
                      <>
                        <p className="text-sm font-medium text-body">
                          {value.name}
                        </p>
                        <p>|</p>
                      </>
                    )}
                    <p className="text-sm font-medium text-muted">
                      {value.contractAddress}
                    </p>
                    <XMarkIcon
                      className="h-4 w-4 cursor-pointer text-muted"
                      onClick={() => onChange?.(undefined)}
                    />
                  </div>
                ) : null}
                <CommandInput
                  placeholder="Search by name or contract address"
                  value={query}
                  onValueChange={onQueryChange}
                  className={cn(
                    "ml-2 h-max bg-transparent p-0 py-1 text-sm outline-none",
                    {
                      "min-w-full flex-1": !isValidAddress,
                      "pointer-events-none ml-0 w-full !p-0 opacity-0":
                        isValidAddress,
                    },
                  )}
                  onBlur={() => {
                    if (!mouseInPopoverContent) setOpen(false);
                  }}
                  onFocus={() => setOpen(true)}
                  ref={queryInputRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  disabled={disabled}
                />
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent
            className="z-20 max-h-[348px] w-[--radix-popper-anchor-width] overflow-y-auto p-1"
            onFocus={() => queryInputRef.current?.focus()}
            onMouseEnter={() => setMouseInPopoverContent(true)}
            onMouseLeave={() => setMouseInPopoverContent(false)}
          >
            <CommandEmpty>
              <p className="text-sm font-medium text-body">
                No custom ABIs found. You can add a new one.
              </p>
            </CommandEmpty>
            <CommandList>
              <CommandGroup title="Recent">
                {data?.customAbis
                  // Filter by query
                  .filter((v) => {
                    if (filter && !filter(v)) return false;
                    if (query === "") return true;
                    return (
                      v.name.toLowerCase().includes(query.toLowerCase()) ||
                      v.contractAddress
                        .toLowerCase()
                        .includes(query.toLowerCase())
                    );
                  })
                  .map((item) => (
                    <CommandItem
                      value={item.contractAddress}
                      onSelect={onSelect}
                      key={item.contractAddress}
                    >
                      <div className="flex items-center gap-2xs">
                        <p className="text-sm font-medium text-body">
                          {item.name}
                        </p>
                        <p>|</p>
                        <p className="text-sm font-medium text-muted">
                          {item.contractAddress}
                        </p>
                      </div>
                    </CommandItem>
                  ))}
              </CommandGroup>
            </CommandList>
          </PopoverContent>
        </Popover>
      </Command>
      {isValidAddress && isNewContract && (
        <Input
          placeholder="Smart Contract Name"
          maxLength={MAX_NAME_LENGTH}
          value={value?.name ?? ""}
          onChange={(v) => {
            onChange?.({
              ...value!,
              name: v.target.value,
            });
          }}
        />
      )}
    </div>
  );
};
