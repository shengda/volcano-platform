import { useOrganizationWalletGroups } from "../address-book/hooks/useOrganizationWalletGroups";
import { useOrganizationWallets } from "../address-book/hooks/useOrganizationWallets";
import {
  Contact,
  ExternalWallet,
  InternalWallet,
} from "../gql/generated/graphql";
import { cn } from "../lib/utils";
import { useNavigateOrg } from "../organization";
import { useOrganizationSafesCompact } from "../safes/hooks/useOrganizationSafesCompact";
import { SafeCompact } from "../safes/hooks/useSafeCompact";
import { SafeIcon, UserAvatar } from "../ui";
import { OpenBookIcon } from "../ui/assets/OpenBookIcon";
import { UserExternalIcon } from "../ui/assets/UserExternalIcon";
import { UserInternalIcon } from "../ui/assets/UserInternalIcon";
import { truncate } from "../utils";
import {
  type AddressType,
  getAddressFromAddressType,
  getAddressIdentifier,
} from "../utils/addresses";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "./ui/Command";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { CommandInput } from "cmdk";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { twMerge } from "tailwind-merge";

type MultipleProps = {
  multiple: true;
  onChange: (addresses: AddressType[]) => void;
  value?: AddressType[];
};

type SingleProps = {
  multiple: false;
  value?: AddressType;
  onChange: (address?: AddressType) => void;
};

type Props = {
  placeholder?: string;
  allowedAddressTypes?: Required<AddressType>["__typename"][];
  /** Filter addresses on an individual level. This is useful if you need to exclude certain address instead of the entire address type */
  filter?: (address: AddressType) => boolean;
  className?: string;
  disabled?: boolean;
  hideAddress?: boolean;
} & (MultipleProps | SingleProps);

const isSameAddress = (a: AddressType, b: AddressType) =>
  getAddressFromAddressType(a) === getAddressFromAddressType(b);

const addressTypeToLabel: Record<Required<AddressType>["__typename"], string> =
  {
    ExternalWallet: "External Addresses",
    InternalWallet: "Internal Addresses",
    Safe: "Safes",
  };

const addressTypeToIcon: Record<
  Required<AddressType>["__typename"],
  React.FunctionComponent<{ className?: string }>
> = {
  ExternalWallet: UserExternalIcon,
  InternalWallet: UserInternalIcon,
  Safe: SafeIcon,
};

export const AddressAndName: React.FC<{
  name?: string | null;
  address?: string | null;
  hideAvatar?: boolean;
}> = ({ address, hideAvatar, name }) => {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2">
        {!hideAvatar && (
          <UserAvatar size="xs" className="h-6 w-6" name={name ?? undefined} />
        )}
        <p className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium text-body">
          {name}
        </p>
      </div>
      {!!address && (
        <div
          className={twMerge(
            "h-max pl-2",
            address ? "border-l border-secondary" : "",
          )}
        >
          <p className="text-sm font-normal leading-none text-muted">
            {truncate(address)}
          </p>
        </div>
      )}
    </div>
  );
};

export const AddressPreviewBadge: React.FC<{
  address: AddressType;
  onClick?: () => void;
  multiple?: boolean;
  hideAddress?: boolean;
}> = ({ address, multiple, onClick, hideAddress }) => (
  <div
    onClick={onClick}
    key={getAddressIdentifier(address)}
    className={cn(
      "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 font-semibold hover:opacity-70",
      {
        "bg-secondary": multiple,
        "w-[calc(100%-4px)] justify-between": !multiple,
      },
    )}
  >
    <AddressAndName
      name={address.name}
      address={!hideAddress ? getAddressFromAddressType(address) : undefined}
    />
    <XMarkIcon className="h-3 w-3 min-w-3" />
  </div>
);

type AddressItemProps = {
  id: string;
  trailingLabel?: React.ReactNode;
  name?: string;
  address?: string;
  items?: AddressItemProps[];
  selected?: boolean;
};

const Item: React.FC<{
  hideAvatar?: boolean;
  item: AddressItemProps;
  onSelect: (item: AddressItemProps) => void;
  multiple?: boolean;
}> = ({ onSelect, item, hideAvatar, multiple }) => {
  const [open, setOpen] = useState(false);

  const mainItem = useMemo(
    () => (
      <CommandItem
        onSelect={() => {
          if (multiple) {
            onSelect(item);
          } else if (item.items) {
            setOpen(!open);
          } else {
            onSelect(item);
          }
        }}
        withCheckbox={multiple}
        selected={item.selected}
        className={item.selected && !multiple ? "bg-secondary" : ""}
      >
        <div className="flex w-full items-center justify-between">
          <AddressAndName
            address={item.address}
            name={item.name}
            hideAvatar={hideAvatar}
          />
          <div
            className={twMerge(
              "flex items-center justify-end gap-2 hover:bg-action-tertiary-hover",
              item.items && item.items.length > 0 && "cursor-pointer",
            )}
            onClick={(e) => {
              if (item.items && item.items.length) {
                e.preventDefault();
                e.stopPropagation();
                setOpen(!open);
              }
            }}
          >
            <div>{item.trailingLabel}</div>
            {item.items && item.items.length > 0 && (
              <div className="flex h-5 w-5 items-center justify-center">
                <ChevronRightIcon
                  className={twMerge(
                    "h-3 w-3 duration-150",
                    open ? "rotate-90" : "",
                  )}
                />
              </div>
            )}
          </div>
        </div>
      </CommandItem>
    ),
    [multiple, item, hideAvatar, open, onSelect],
  );

  if (!item.items) return mainItem;
  return (
    <CommandList key={item.id} className="w-full">
      {mainItem}
      {open && (
        <div>
          <AddressesGroup
            multiple={multiple}
            hideAvatar={hideAvatar}
            className="pl-4"
            items={item.items}
            onSelect={onSelect}
          />
        </div>
      )}
    </CommandList>
  );
};

const AddressesGroup: React.FC<{
  items: AddressItemProps[];
  label?: string;
  onSelect: (item: AddressItemProps) => void;
  className?: string;
  hideAvatar?: boolean;
  multiple?: boolean;
}> = ({ className, hideAvatar, items, label, multiple, onSelect }) => {
  if (items.length === 0) return null;

  return (
    <CommandGroup heading={label} className={className}>
      <CommandList>
        {items.map((item) => (
          <Item
            multiple={multiple}
            hideAvatar={hideAvatar}
            item={item}
            onSelect={onSelect}
            key={item.id}
          />
        ))}
      </CommandList>
    </CommandGroup>
  );
};

/**
 * TODO: support for single input
 */
export const AdvancedAddressSelect: React.FC<Props> = ({
  value,
  multiple,
  onChange,
  placeholder = "Select an address",
  allowedAddressTypes = ["InternalWallet", "ExternalWallet", "Safe"],
  filter,
  className,
  disabled,
  hideAddress,
}) => {
  const queryInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [mouseInPopoverContent, setMouseInPopoverContent] = useState(false);
  const [open, setOpen] = useState(false);
  const [showAllPreview, setShowAllPreview] = useState(false);

  const { walletGroups: addressesGroups } = useOrganizationWalletGroups();
  const { safes: allSafes } = useOrganizationSafesCompact();
  const { wallets: orgWallets } = useOrganizationWallets();
  const navigate = useNavigateOrg();

  const internalAddresses = useMemo(() => {
    if (!allowedAddressTypes.includes("InternalWallet")) return [];
    return (orgWallets ?? [])?.filter(
      (a) =>
        a.__typename === "InternalWallet" &&
        (!filter || filter(a as InternalWallet)),
    ) as InternalWallet[];
  }, [orgWallets, allowedAddressTypes, filter]);

  const externalAddresses = useMemo(() => {
    if (!allowedAddressTypes.includes("ExternalWallet")) return [];
    return (orgWallets ?? [])?.filter(
      (a) =>
        a.__typename === "ExternalWallet" &&
        (!filter || filter(a as ExternalWallet)),
    ) as ExternalWallet[];
  }, [orgWallets, allowedAddressTypes, filter]);

  const safes = useMemo(() => {
    if (!allowedAddressTypes.includes("Safe")) return [];
    return allSafes?.filter((s) => !filter || filter(s)) ?? [];
  }, [allSafes, allowedAddressTypes, filter]);

  const allAddresses: AddressType[] = useMemo(
    () => [...internalAddresses, ...externalAddresses, ...safes],
    [externalAddresses, internalAddresses, safes],
  );

  /**
   * AddressesGroups aren't real addresses to be selected, they're just a way to select from allAddresses
   * in bulk. Hence we filter out all the groups that don't have all of their wallets in the list
   * */
  const filteredAddressesGroups = useMemo(() => {
    if (!addressesGroups) return [];
    return addressesGroups.filter((group) =>
      group.wallets.every((wallet) =>
        allAddresses.some(
          (address) => getAddressIdentifier(address) === wallet.walletId,
        ),
      ),
    );
  }, [allAddresses, addressesGroups]);

  const addressesByType = useMemo(
    () => ({
      ExternalWallet: externalAddresses,
      InternalWallet: internalAddresses,
      Safe: safes,
    }),
    [externalAddresses, internalAddresses, safes],
  );

  const isAddressesSelected = useCallback(
    (addresses: AddressType[]) => {
      if (!value) return false;
      return addresses.every((a) =>
        multiple
          ? value.find((selected) => isSameAddress(selected, a))
          : isSameAddress(value, a),
      );
    },
    [multiple, value],
  );

  const isCategorySelected = useMemo(
    (): Record<Required<AddressType>["__typename"] | "all", boolean> => ({
      all: isAddressesSelected(allAddresses),
      InternalWallet: isAddressesSelected(internalAddresses),
      ExternalWallet: isAddressesSelected(externalAddresses),
      Safe: isAddressesSelected(safes),
    }),
    [
      allAddresses,
      externalAddresses,
      internalAddresses,
      isAddressesSelected,
      safes,
    ],
  );

  const handleToggleAll = useCallback(() => {
    if (multiple) {
      onChange?.(isCategorySelected.all ? [] : allAddresses ?? []);
    }
  }, [allAddresses, isCategorySelected.all, multiple, onChange]);

  /**
   * Given an address or a list of addresses, handles whether they should be selected or unselected
   * When a list of addresses is selected, a "Select all" or "Unselect all" behavior is expected
   * This is so that you can for example, select a user, and have all of their addresses selected
   * even if one of the addresses was previously selected
   */
  const handleAddresses = useCallback(
    (newValue?: AddressType | AddressType[]) => {
      if (!newValue) return; // selecting non address option (e.g. all of something)
      // allow passing single or multiple addresses
      const addresses = Array.isArray(newValue) ? newValue : [newValue];
      // cache whether all addresses were selected
      const allWereSelected = isAddressesSelected(addresses);

      if (multiple) {
        const currentAddresses = value ?? [];
        // first we remove all addresses that may be inserted later
        const newAddresses = currentAddresses.filter(
          (a) => !addresses.some((address) => isSameAddress(a, address)),
        );

        // then if they are supposed to be selected, we re-add all of them
        if (!allWereSelected) newAddresses.push(...addresses);
        onChange?.(newAddresses);
      } else {
        // if single address, we just toggle the address
        const newAddress = addresses[0];
        if (!newAddress) return; // something wrong
        setOpen(false);
        onChange?.(
          value
            ? isSameAddress(value, newAddress)
              ? undefined
              : newAddress
            : newAddress,
        );
      }
    },
    [isAddressesSelected, multiple, onChange, value],
  );

  const handleSelect = useCallback(
    (type: Required<AddressType>["__typename"], row: AddressItemProps) => {
      setQuery("");
      switch (type) {
        case "InternalWallet": {
          const address = addressesByType.InternalWallet.find(
            ({ walletId, contact }) =>
              walletId === row.id || contact.contactId === row.id,
          );
          if (!address) return;
          // if selecting a user, we want to select all of the addresses that belong to the user
          const isUser = row.id === address.contact.contactId;
          const addresses = isUser
            ? addressesByType.InternalWallet.filter(
                ({ contact }) => contact.contactId === row.id,
              )
            : [address];
          handleAddresses(addresses);
          break;
        }
        case "Safe":
          return handleAddresses(safes.find(({ safeId }) => safeId === row.id));
        default:
          return handleAddresses(
            externalAddresses.find(({ walletId }) => walletId === row.id),
          );
      }
    },
    [addressesByType.InternalWallet, externalAddresses, handleAddresses, safes],
  );

  const handleSelectGroup = useCallback(
    (item: AddressItemProps) => {
      const group = filteredAddressesGroups.find((g) => g.id === item.id);
      if (group) {
        const addresses = group.wallets
          .map((wallet) =>
            allAddresses.find(
              (a) => getAddressIdentifier(a) === wallet.walletId,
            ),
          )
          .filter((a) => a) as AddressType[];
        handleAddresses(addresses);
      } else {
        // a single address of the group was selected
        const type = allAddresses.find(
          (a) => getAddressIdentifier(a) === item.id,
        )?.__typename;
        handleSelect(type ?? "InternalWallet", item);
      }
    },
    [allAddresses, filteredAddressesGroups, handleAddresses, handleSelect],
  );

  type ParseAddressesToItemsProps =
    | { addresses: InternalWallet[]; type: "InternalWallet" }
    | { addresses: ExternalWallet[]; type: "ExternalWallet" }
    | { addresses: SafeCompact[]; type: "Safe" };

  const parseAddressesToItems = ({
    type,
    addresses,
  }: ParseAddressesToItemsProps): AddressItemProps[] => {
    switch (type) {
      case "InternalWallet": {
        // group addresses by user
        const users = internalAddresses.reduce(
          (acc, addr) => {
            const cur = acc[addr.contact.contactId] ?? {
              ...addr.contact,
              addresses: [],
            };
            cur.addresses.push(addr);
            acc[addr.contact.contactId] = cur;
            return acc;
          },
          {} as Record<string, Contact & { addresses: InternalWallet[] }>,
        );

        return Object.values(users)
          .map((user) => ({
            id: user.contactId,
            name: `${user.firstName} ${user.lastName}`,
            // display the only address if user only has 1 address
            address:
              user.addresses.length === 1
                ? user.addresses[0]!.address
                : undefined,
            items: user.addresses
              .map((address) => {
                return {
                  id: address.walletId,
                  address: address.address,
                  name: address.name,
                  selected: isAddressesSelected([address]),
                };
              })
              .filter((a) =>
                [
                  a.name,
                  a.address,
                  user.firstName,
                  user.lastName,
                  `${user.firstName} ${user.lastName}`,
                ].some((word) =>
                  word.toLowerCase().includes(query.toLowerCase()),
                ),
              ),
            trailingLabel: (
              <p className="text-xs text-muted">
                {user.addresses.length} address
                {user.addresses.length > 1 ? "es" : ""}
              </p>
            ),
            selected: isAddressesSelected(user.addresses),
          }))
          .filter((user) => {
            if (query.trim() === "") return true;
            if (user.items.length > 0) return true;
            return user.name.toLowerCase().includes(query.toLowerCase());
          });
      }
      case "Safe":
        return addresses
          .map((address) => ({
            id: address.safeId,
            address: address.safeAddress,
            name: address.name,
            selected: isAddressesSelected([address]),
          }))
          .filter((a) => {
            if (query.trim() === "") return true;
            return [a.name, a.address].some((word) =>
              word.toLowerCase().includes(query.toLowerCase()),
            );
          });
      default: {
        return addresses
          .map((address) => ({
            id: address.walletId,
            address: address.address,
            name: address.name,
            selected: isAddressesSelected([address]),
          }))
          .filter((a) => {
            if (query.trim() === "") return true;
            return [a.name, a.address].some((word) =>
              word.toLowerCase().includes(query.toLowerCase()),
            );
          });
      }
    }
  };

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

  const isWalletIdInList = useCallback(
    (id: string) =>
      value &&
      (multiple
        ? !!value.find((a) => getAddressIdentifier(a) === id)
        : getAddressIdentifier(value) === id),
    [multiple, value],
  );

  useEffect(() => {
    if (!open && mouseInPopoverContent) setMouseInPopoverContent(false);
  }, [mouseInPopoverContent, open]);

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
              "flex min-h-12 w-full flex-1 items-center justify-between rounded-md border bg-transparent p-1 pr-3",
              className,
            )}
            onClick={() => queryInputRef.current?.focus()}
          >
            <div className="flex w-full flex-wrap gap-1">
              {value &&
                (showAllPreview
                  ? multiple
                    ? value
                    : [value]
                  : (multiple ? value : [value]).slice(0, 2)
                ).map((address) => (
                  <AddressPreviewBadge
                    address={address}
                    key={getAddressIdentifier(address)}
                    onClick={() => handleAddresses(address)}
                    multiple={multiple}
                    hideAddress={hideAddress}
                  />
                ))}
              {multiple && value && value.length > 2 ? (
                <div
                  className="flex cursor-pointer items-center px-2 text-xs text-muted hover:text-action-tertiary"
                  onClick={() => setShowAllPreview(!showAllPreview)}
                >
                  {showAllPreview ? "Hide" : "+"} {value.length - 2} addresses
                </div>
              ) : null}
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
                  "ml-2 h-max bg-transparent p-0 py-1 text-sm outline-none",
                  {
                    "min-w-[50%] flex-1": multiple || !value,
                    "pointer-events-none ml-0 w-0 overflow-hidden !p-0 opacity-0":
                      !multiple && value,
                    "cursor-not-allowed opacity-50": disabled,
                  },
                )}
                placeholder={placeholder}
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
        >
          <CommandEmpty className="flex flex-col items-center justify-center gap-2 p-4">
            <p>No addresses found.</p>
            <span
              className="cursor-pointer text-action-primary hover:text-action-primary-hover"
              onClick={() => navigate("/address-book")}
            >
              Add new address
            </span>
          </CommandEmpty>
          <CommandList>
            {query.trim() === "" &&
              multiple &&
              allAddresses &&
              allAddresses.length > 0 && (
                <CommandItem
                  onSelect={handleToggleAll}
                  selected={isCategorySelected.all}
                  withCheckbox
                  id="all"
                >
                  <div className="flex h-6 w-6 items-center justify-center">
                    <OpenBookIcon className="h-4 w-4" />
                  </div>
                  <p className="ml-2 text-sm">All contacts in Address Book</p>
                </CommandItem>
              )}
            {query.trim() === "" &&
              multiple &&
              allowedAddressTypes.map((type) =>
                addressesByType[type].length > 0 ? (
                  <CommandItem
                    key={type}
                    onSelect={() => handleAddresses(addressesByType[type])}
                    selected={isCategorySelected[type]}
                    withCheckbox
                    id={type}
                  >
                    <div className="flex h-6 w-6 items-center justify-center">
                      {addressTypeToIcon[type]({ className: "h-5 w-5" })}
                    </div>
                    <p className="ml-2 text-sm">
                      All {addressTypeToLabel[type]}
                    </p>
                  </CommandItem>
                ) : null,
              )}
            {allowedAddressTypes.map((type) => (
              <AddressesGroup
                key={type}
                multiple={multiple}
                label={addressTypeToLabel[type]}
                items={parseAddressesToItems({
                  type,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  addresses: addressesByType[type] as any,
                })}
                onSelect={(row) => handleSelect(type, row)}
              />
            ))}

            {/**
             * Groups get a special treatment because they're not addresses
             * When a group is selected, we find all of the addresses that belong to the group
             * and select all the addresses, instead of selecting the group itself
             * This makes handling the selection of the groups much easier for the parent component
             * */}
            <AddressesGroup
              key="groups"
              label="Groups"
              hideAvatar
              multiple={multiple}
              items={filteredAddressesGroups
                .map((group) => ({
                  id: group.id,
                  name: group.name,
                  trailingLabel: (
                    <p className="text-xs text-muted">
                      {group.wallets.length} addresses
                    </p>
                  ),
                  items: group.wallets
                    .map((wallet) => ({
                      id: wallet.walletId,
                      name: wallet.name,
                      address: wallet.address,
                      selected: isWalletIdInList(wallet.walletId),
                    }))
                    .filter(
                      (a) =>
                        [a.name, a.address].some((word) =>
                          word.toLowerCase().includes(query.toLowerCase()),
                        ) ||
                        group.name.toLowerCase().includes(query.toLowerCase()),
                    ),
                  selected: group.wallets.every((wallet) =>
                    isWalletIdInList(wallet.walletId),
                  ),
                }))
                .filter((group) => {
                  if (query.trim() === "") return true;
                  if (group.items.length > 0) return true;
                  return group.name.toLowerCase().includes(query.toLowerCase());
                })}
              onSelect={handleSelectGroup}
            />
          </CommandList>
        </PopoverContent>
      </Popover>
    </Command>
  );
};
