import { cn } from "../lib/utils";
import { Modal } from "../ui";
import usePersistentState from "../utils/hooks/usePersistentState.tsx";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/Command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";
import { useAuth0 } from "@auth0/auth0-react";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ChevronDownIcon, XMarkIcon } from "@heroicons/react/16/solid";
import UniswapTokenList from "@uniswap/default-token-list";
import { formatUnits } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

export type TokenWithBalance = TokenBasicInfo & {
  balanceBN: bigint;
  priceUSD?: number;
};

type MultipleProps = {
  multiple: true;
  value?: TokenBasicInfo[];
  onChange: (value?: TokenBasicInfo[]) => void;
};

type SingleProps = {
  multiple?: false;
  value?: TokenBasicInfo;
  onChange: (value?: TokenBasicInfo) => void;
};

type AssetsSelectProps = {
  chainId?: ChainId;
  disableAddToken?: boolean;
  filter?: (asset: TokenBasicInfo) => boolean;
  maxTokens?: number;
  className?: string;
  selectClassName?: string;
  label?: string;
  tokensWithBalance?: TokenWithBalance[];
  placeholder?: string;
  disabled?: boolean;
} & (SingleProps | MultipleProps);

type CustomTokenSelectProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (token: TokenBasicInfo) => void;
  selectedCustomTokens: Record<string, TokenBasicInfo>;
  chainId?: ChainId;
  className?: string;
  title?: string;
};

/**
 * TODO: Support arbitrary tokens input
 */
export const TokensSelect: React.FC<AssetsSelectProps> = ({
  chainId,
  disableAddToken,
  onChange,
  value,
  filter,
  maxTokens,
  className,
  selectClassName,
  label,
  tokensWithBalance,
  placeholder,
  multiple,
  disabled,
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mouseInPopoverContent, setMouseInPopoverContent] = useState(true);
  const queryInputRef = useRef<HTMLInputElement>(null);
  const popoverContentRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth0();
  const [customTokens, setCustomTokens] = usePersistentState<
    Record<string, TokenBasicInfo>
  >({}, `customTokens:${chainId}:${user?.email}`);

  useEffect(() => {
    // Hide popover if clicked outside of it
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverContentRef.current &&
        !popoverContentRef.current.contains(event.target as Node | null)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const tokens = useMemo((): (TokenBasicInfo & {
    balanceBN?: bigint;
    priceUSD?: number;
    selected?: boolean;
  })[] => {
    if (!chainId) return [];
    const tokensForChain = getNetworkByChainId(chainId)?.tokens;
    const knownTokens = tokensForChain ? [...tokensForChain.tokens] : [];

    const ownedTokens: TokenWithBalance[] = [];

    if (tokensWithBalance) {
      tokensWithBalance.forEach((b) => {
        // since tokensWithBalance dont come with logo, we need to find the logo from known tokens list
        const index = knownTokens.findIndex(
          (t) => t.address.toLowerCase() === b.address.toLowerCase(),
        );
        let token = b;
        if (index > -1) {
          // remove token from known tokens
          const known = knownTokens[index];
          if (known) token = { ...token, ...known };
          knownTokens.splice(index, 1);
        } else {
          // try to find token in Uniswap list
          const index = UniswapTokenList.tokens.findIndex(
            (t) => t.address.toLowerCase() === b.address.toLowerCase(),
          );
          if (index > -1) {
            const known = UniswapTokenList.tokens[index];
            if (known) token = { ...token, ...known } as TokenWithBalance;
          }
        }
        ownedTokens.push(token);
      });
    }

    const allTokens = [...ownedTokens, ...knownTokens];
    const filteredTokens = [
      ...(filter ? allTokens.filter(filter) : allTokens),
      ...(
        Object.values(
          customTokens as Record<string, object>,
        ) as TokenBasicInfo[]
      ).filter(
        // filter out tokens that are already in ownedTokens
        (token) => !ownedTokens.some((t) => t.address === token.address),
      ),
    ];
    const queriedTokens = query
      ? filteredTokens.filter(
          (token) =>
            token.symbol.toLowerCase().includes(query.toLowerCase()) ||
            token.name.toLowerCase().includes(query.toLowerCase()) ||
            token.address.toLowerCase().includes(query.toLowerCase()),
        )
      : filteredTokens;

    const cappedFilteredTokens = maxTokens
      ? queriedTokens.slice(0, maxTokens)
      : queriedTokens;

    return cappedFilteredTokens.map((token) => ({
      ...token,
      selected: multiple
        ? value?.some((v) => v.address === token.address)
        : value?.address === token.address,
    }));
  }, [
    chainId,
    filter,
    maxTokens,
    tokensWithBalance,
    value,
    multiple,
    query,
    customTokens,
  ]);

  // Change handler according to multiple or single mode
  const handleChange = useCallback(
    (address: `0x${string}`) => {
      const asset = tokens.find((t) => t.address === address);
      if (multiple) {
        if (value?.some((v) => v.address === address)) {
          onChange?.(value.filter((v) => v.address !== address));
        } else {
          onChange?.([...(value ?? []), asset as TokenBasicInfo]);
        }
      } else {
        onChange?.(asset as TokenBasicInfo);
        setOpen(false);
      }
    },
    [multiple, onChange, tokens, value],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const input = queryInputRef.current;
      if (input) {
        if (e.key === "Delete" || e.key === "Backspace") {
          if (input.value === "") {
            if (multiple) {
              const removedLast = (value ?? [])?.slice(0, -1);
              onChange?.(removedLast ?? []);
            } else {
              onChange?.(undefined);
            }
          }
        }
        // This is not a default behaviour of the <input /> field
        if (e.key === "Escape") {
          input.blur();
        }
      }
    },
    [multiple, onChange, value],
  );

  const getAssetByAddress = useCallback(
    (address: `0x${string}` | undefined) => {
      if (!address) return undefined;

      const token = tokens.find((t) => t.address === address);
      if (!token)
        return {
          address: address,
          symbol: "Unknown",
          logoURI: "https://cdn-icons-png.freepik.com/512/18/18593.png",
        };

      return token;
    },
    [tokens],
  );

  return (
    <Command
      onKeyDown={handleKeyDown}
      shouldFilter={false}
      className={twMerge(disabled && "cursor-not-allowed opacity-50")}
    >
      <Popover modal={false} open={open}>
        <PopoverTrigger asChild>
          <div
            className={twMerge(
              "flex min-h-12 w-full items-center justify-center rounded-md border bg-transparent px-1",
              className,
            )}
            onClick={() => queryInputRef.current?.focus()}
          >
            <div className={cn("flex w-full pl-2", selectClassName)}>
              {value && multiple
                ? value.map((token, i) => {
                    const asset = getAssetByAddress(token.address);
                    return (
                      <div
                        className="flex items-center gap-2"
                        key={token.address}
                      >
                        {asset && asset.logoURI !== "" && (
                          <img src={asset.logoURI} className="h-5 w-5" />
                        )}

                        <p className="text-sm text-body">
                          {token?.symbol}
                          {value.length > 0 && i === value.length - 1
                            ? ""
                            : ","}
                        </p>
                      </div>
                    );
                  })
                : !multiple &&
                  value &&
                  [value].map((token) => {
                    const asset = getAssetByAddress(token.address);
                    return (
                      <div
                        className="flex items-center gap-1"
                        key={token.address}
                      >
                        {asset?.logoURI && (
                          <img src={asset?.logoURI} className="h-5 w-5" />
                        )}

                        <p className="text-sm text-body">{token.symbol}</p>
                      </div>
                    );
                  })}
              <CommandInput
                value={query}
                onValueChange={(value) =>
                  // empty string will mess up Command's sorting
                  setQuery(value.trim() === "" ? "" : value)
                }
                onBlur={() => {
                  if (!mouseInPopoverContent) {
                    setQuery("");
                    setOpen(false);
                  }
                }}
                onFocus={() => setOpen(true)}
                ref={queryInputRef}
                className={cn(
                  "h-max min-w-2xl bg-transparent p-0 py-1 text-sm outline-none",
                  {
                    "min-w-[50%] flex-1": multiple || !value,
                    "pointer-events-none ml-0 w-0 overflow-hidden !p-0 opacity-0":
                      !multiple && value,
                  },
                )}
                placeholder={placeholder ?? "Select Asset"}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                disabled={disabled}
              />
            </div>
            <ChevronDownIcon
              className={twMerge(
                "h-4 w-4 duration-150",
                open ? "rotate-180" : "",
              )}
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="z-20 max-h-[348px] w-[--radix-popper-anchor-width] overflow-y-auto p-1"
          onFocus={() => queryInputRef.current?.focus()}
          onMouseEnter={() => setMouseInPopoverContent(true)}
          onMouseLeave={() => setMouseInPopoverContent(false)}
          ref={popoverContentRef}
        >
          <CommandEmpty className="flex flex-col items-center justify-center gap-2 p-4">
            <p className="text-sm text-body">No token found.</p>
          </CommandEmpty>
          <CommandList>
            <CommandGroup heading={label}>
              {tokens.map((asset) => {
                const balance = asset.balanceBN
                  ? parseFloat(formatUnits(asset.balanceBN, asset.decimals))
                  : 0;
                const assetValue = asset.priceUSD
                  ? balance * asset.priceUSD
                  : 0;
                return (
                  <CommandItem
                    value={asset.address.toLowerCase()}
                    key={asset.address}
                    onSelect={() => handleChange(asset.address)}
                    selected={asset.selected}
                  >
                    <div className="flex items-center gap-2">
                      <img src={asset.logoURI} className="h-5 w-5" />
                      <p className="text-sm text-body">{asset.symbol}</p>
                      {balance > 0 ? (
                        <p className="text-xs font-medium text-muted">
                          {balance.toFixed(4)} {asset.symbol} ($
                          {assetValue.toFixed(2)})
                        </p>
                      ) : null}
                      {!!customTokens?.[asset.address] && (
                        <button
                          className="absolute right-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();

                            delete customTokens[asset.address];
                            setCustomTokens({ ...customTokens });

                            if (!multiple && value?.address === asset.address) {
                              onChange?.(undefined);
                            }
                          }}
                          type="button"
                        >
                          <XMarkIcon className="h-6 w-6 fill-icon-disabled" />
                        </button>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
              {!disableAddToken && (
                <CommandItem
                  key="add-token"
                  onSelect={() => {
                    setOpen(false);
                    setModalOpen(true);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-action-tertiary">Add token</p>
                  </div>
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </PopoverContent>
      </Popover>
      <CustomTokenModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={(token: TokenBasicInfo) => {
          setCustomTokens({ ...customTokens, [token.address]: token });
          tokens.push(token);
          handleChange(token.address);
        }}
        selectedCustomTokens={customTokens as Record<string, TokenBasicInfo>}
        chainId={chainId}
      />
    </Command>
  );
};

export const CustomTokenModal: React.FC<CustomTokenSelectProps> = ({
  open,
  onClose,
  onSelect,
  selectedCustomTokens,
  chainId,
  className,
  title = "Add Custom Token",
}) => {
  const [query, setQuery] = useState("");
  const queryInputRef = useRef<HTMLInputElement>(null);

  const tokens = useMemo((): (TokenBasicInfo & {
    balanceBN?: bigint;
    priceUSD?: number;
    selected?: boolean;
  })[] => {
    if (!chainId) return [];
    const tokensForChain = UniswapTokenList.tokens.filter(
      (token) => token.chainId.toString() === chainId.toString(),
    ) as TokenBasicInfo[];
    const knownTokens = getNetworkByChainId(chainId)?.tokens.tokens;

    const allTokens = tokensForChain.filter(
      (token) =>
        !knownTokens?.some((v) => v.address === token.address) &&
        !selectedCustomTokens[token.address],
    );

    const queriedTokens = query
      ? allTokens.filter(
          (token) =>
            token.symbol.toLowerCase().includes(query.toLowerCase()) ||
            token.name.toLowerCase().includes(query.toLowerCase()) ||
            token.address.toLowerCase().includes(query.toLowerCase()),
        )
      : allTokens;

    return queriedTokens;
  }, [chainId, query, selectedCustomTokens]);

  return (
    <Modal
      showCloseButton
      className="w-160 p-6"
      isOpen={open}
      onClose={onClose}
    >
      <div className="flex w-full flex-1 flex-col space-y-4">
        <span className="flex-1 text-center text-lg font-semibold">
          {title}
        </span>
        <div className="px-8 py-4">
          <div
            className={twMerge(
              "flex min-h-12 w-full flex-1 items-center justify-between rounded-md border bg-primary p-1 pr-3",
              "cursor-pointer",
              className,
            )}
            onClick={() => queryInputRef.current?.focus()}
          >
            <div className="flex w-full gap-3 pl-2">
              <CommandInput
                value={query}
                onValueChange={(value) =>
                  // empty string will mess up Command's sorting
                  setQuery(value.trim() === "" ? "" : value)
                }
                ref={queryInputRef}
                className={cn(
                  "ml-2 h-max bg-transparent p-0 py-1 text-sm outline-none",
                  "min-w-[50%] flex-1",
                )}
                placeholder={"Enter token name, symbol or address"}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              />
            </div>
            <ChevronDownIcon
              className={twMerge(
                "h-4 w-4 duration-150",
                open ? "rotate-180" : "",
              )}
            />
          </div>
          <CommandEmpty className="flex flex-col items-center justify-center gap-2 p-4">
            <p className="text-sm text-body">No token found.</p>
          </CommandEmpty>
          <CommandList>
            <CommandGroup heading="Available Assets">
              {open &&
                tokens.map((asset) => (
                  <CommandItem
                    value={asset.address.toLowerCase()}
                    key={asset.address}
                    onSelect={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    selected={asset.selected}
                  >
                    <div className="flex items-center gap-2">
                      <img src={asset.logoURI} className="h-5 w-5" />
                      <p className="text-sm text-body">{asset.symbol}</p>
                      <p className="text-xs font-medium text-muted">
                        {asset.name}
                      </p>
                    </div>
                  </CommandItem>
                ))}
              {/* TODO: Add custom token by address with CMC API */}
              {/* tokens.length === 0 && isAddress(query) && (
                <CommandItem
                  key="add-token"
                  onSelect={() => {
                    onSelect({ address: query });
                    onClose();
                  }}
                >
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-action-tertiary">Add custom token by the address</p>
                  </div>
                </CommandItem>
              )*/}
            </CommandGroup>
          </CommandList>
        </div>
      </div>
    </Modal>
  );
};
