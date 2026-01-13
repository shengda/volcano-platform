import { truncate } from "../../utils";
import { ERROR_TEXT_CLASS_NAMES } from "../../utils/constants.ts";
import { Divider } from "./Divider.tsx";
import { SelectWrapper } from "./Select.tsx";
import { UserInfo } from "./UserInfo.tsx";
import { WhiteListAddressSelectOption } from "./WhiteListAddressSelectOption.tsx";
import {
  Address,
  AddressAndContactSelect,
  GroupSelect,
  Option,
  selectAllOptionTypes,
  SelectOptionType,
} from "./WhitelistAddressSelect.types.tsx";
import { XMarkIcon } from "@heroicons/react/16/solid";
import { BookOpenIcon, UserIcon } from "@heroicons/react/24/outline";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { twMerge } from "tailwind-merge";

const selectAllOptions: Option[] = [
  {
    type: SelectOptionType.SELECT_ALL_CONTACTS,
    label: "All Contacts from Address Book",
    value: "selectAllAddressBookAccount",
    Icon: BookOpenIcon,
  },
  {
    type: SelectOptionType.SELECT_ALL_INTERNAL_ADDRESS,
    label: "All Internal Addresses ",
    value: "selectAllInternal",
    Icon: UserIcon,
  },
  {
    type: SelectOptionType.SELECT_ALL_EXTERNAL_ADDRESS,
    label: "All External Addresses ",
    value: "selectAllExternal",
    Icon: UserIcon,
  },
];

type Props = {
  value?: string[];
  onChange: (value: string[]) => void;
  error: boolean;
  placeholder?: string;
  isOpen: boolean;
  showLabel?: boolean;
  addresses: AddressAndContactSelect[];
  groups: GroupSelect[];
  contacts: AddressAndContactSelect[];
};

const getAllNewSelectedAddress = (options: Option[]) => {
  return options.reduce((acc: string[], option: Option) => {
    if (option?.accounts?.length) {
      return [
        ...acc,
        ...option.accounts
          .map((o) => o.address)
          .filter((address): address is string => !!address),
      ];
    } else if (option.address) {
      return [...acc, option.address];
    } else {
      return acc;
    }
  }, []);
};

export const WhitelistAddressSelect = ({
  value,
  onChange,
  error,
  placeholder = "Select whitelisted address...",
  showLabel,
  groups,
  addresses,
  contacts,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLDivElement>(null);

  const addressSelectOptions: Option[] = useMemo(
    () =>
      addresses?.map((address) => ({
        type: address?.type,
        label: address?.address,
        name: address?.name,
        image: address?.image,
        address: address?.address,
        value: address?.address,
        isTeamMember: address?.isTeamMember,
        accounts: address?.accounts,
      })),
    [addresses],
  );

  const contactSelectOptions: Option[] = useMemo(
    () =>
      contacts?.map((contact) => ({
        type: contact?.type,
        label: contact?.address,
        name: contact?.name,
        image: contact?.image,
        address: contact?.address,
        value: contact?.address,
        isTeamMember: contact?.isTeamMember,
        accounts: contact?.accounts,
      })),
    [contacts],
  );

  const groupSelectOptions: Option[] = useMemo(
    () =>
      groups.map((group: GroupSelect) => ({
        type: SelectOptionType.GROUP,
        value: group?.groupName,
        label: group?.groupName,
        groupAddress: group?.groupAddress,
      })),
    [groups],
  );

  const selectedOption = useMemo(() => {
    if (value === undefined) return undefined;

    const selectedAddress = addresses?.filter((option) =>
      value.includes(option.address),
    );
    const selectedContacts = contacts?.filter((option) =>
      value.includes(option.address),
    );

    const groupAddresses = groupSelectOptions?.reduce(
      (acc: Address[], group: Option) => {
        const addresses = group?.groupAddress?.filter((option) =>
          value.includes(option.address),
        );
        return [...acc, ...(addresses ?? [])];
      },
      [],
    );

    return [...selectedAddress, ...selectedContacts, ...groupAddresses];
  }, [addresses, contacts, groupSelectOptions, value]);

  const isOptionSelected = useMemo(() => {
    if (!selectedOption) return false;

    return selectedOption.length > 0;
  }, [selectedOption]);

  const handleValueChange = useCallback(
    (option: string) => {
      if (value?.includes(option)) {
        onChange(value.filter((v) => v !== option));
        return;
      }
      onChange([...(value ?? []), option]);
    },
    [onChange, value],
  );

  const getUpdatedValues = useCallback(
    (addresses: string[]) => {
      return (
        addresses.reduce((acc, address) => {
          if (value?.includes(address)) {
            return acc?.filter((v) => v !== address);
          } else {
            return [...(acc ?? []), address];
          }
        }, value) ?? []
      );
    },
    [value],
  );

  const onGroupSelect = (option: Option) => {
    const newSelectedAddresses =
      groupSelectOptions
        .find((group) => group.value === option.value)
        ?.groupAddress?.map((o) => o.address) ?? [];

    const updatedValues = getUpdatedValues(newSelectedAddresses);
    onChange(updatedValues ?? []);
  };

  const onSelectAllOptionClick = useCallback(
    (type: SelectOptionType) => {
      let newSelectedAddresses: string[] = [];
      switch (type) {
        case SelectOptionType.SELECT_ALL_CONTACTS: {
          newSelectedAddresses = getAllNewSelectedAddress(contactSelectOptions);
          break;
        }
        case SelectOptionType.SELECT_ALL_INTERNAL_ADDRESS: {
          newSelectedAddresses = getAllNewSelectedAddress(
            addressSelectOptions.filter(
              (o) => o.type === SelectOptionType.INTERNAL_ADDRESS,
            ) ?? [],
          );
          break;
        }
        case SelectOptionType.SELECT_ALL_EXTERNAL_ADDRESS: {
          newSelectedAddresses = getAllNewSelectedAddress(
            addressSelectOptions.filter(
              (o) => o.type === SelectOptionType.EXTERNAL_ADDRESS,
            ) ?? [],
          );
          break;
        }
      }

      const updatedAddresses = getUpdatedValues(newSelectedAddresses);

      onChange(updatedAddresses ?? []);
    },
    [addressSelectOptions, contactSelectOptions, getUpdatedValues, onChange],
  );

  const handleOptionClick = useCallback(
    (option: string, type: SelectOptionType) => {
      if (selectAllOptionTypes.includes(type)) {
        onSelectAllOptionClick(type);
      } else {
        handleValueChange(option);
      }
    },
    [onSelectAllOptionClick, handleValueChange],
  );

  const selectedItems = useMemo(() => {
    const isAllContactsSelected = contactSelectOptions.every((contact) =>
      contact?.accounts?.length
        ? contact.accounts?.some((ele) => value?.includes(ele?.address))
        : value?.includes(contact.address!),
    );
    const isAllInternalSelected = addressSelectOptions
      .filter((address) => address?.type === SelectOptionType.INTERNAL_ADDRESS)
      .every((addr) =>
        addr?.accounts?.length
          ? addr.accounts?.some((ele) => value?.includes(ele?.address))
          : value?.includes(addr.address!),
      );
    const isAllExternalSelected = addressSelectOptions
      .filter((address) => address?.type === SelectOptionType.EXTERNAL_ADDRESS)
      .every((addr) =>
        addr?.accounts?.length
          ? addr.accounts?.some((ele) => value?.includes(ele?.address))
          : value?.includes(addr.address!),
      );

    return {
      selectAllAddressBookAccount: isAllContactsSelected,
      selectAllInternal: isAllInternalSelected,
      selectAllExternal: isAllExternalSelected,
    };
  }, [value, contactSelectOptions, addressSelectOptions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedAddressToRender = useMemo(
    () =>
      (selectedOption?.length ?? 0) > 3
        ? selectedOption?.slice(0, 3)
        : selectedOption,
    [selectedOption],
  );

  const isGroupSelected = useCallback(
    (group: Option) => {
      return group?.groupAddress?.every(
        (addr) => value?.includes(addr.address!),
      );
    },
    [value],
  );

  const isAddressSelected = useCallback(
    (address: Option) => {
      return address.accounts?.length
        ? address.accounts.some((ele) => value?.includes(ele.address))
        : value?.includes(address.address!);
    },
    [value],
  );

  return (
    <div className="relative" ref={toggleButtonRef}>
      <SelectWrapper
        className="focus:!ring-0"
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        error={Boolean("")}
      >
        <div className="relative text-start">
          {showLabel && (
            <p
              className={twMerge(
                "mb-1 text-start text-2xs font-normal",
                ERROR_TEXT_CLASS_NAMES[String(Boolean(error))],
              )}
            >
              {placeholder}
            </p>
          )}
          {selectedOption && (
            <div
              className={twMerge(
                "flex flex-wrap items-center gap-2",
                !isOptionSelected && "py-0.5",
              )}
            >
              {(selectedAddressToRender ?? []).map((o) => (
                <div
                  key={o.address}
                  className="flex items-center space-x-2 rounded-md bg-secondary px-xs py-3xs"
                >
                  <div className="flex items-center space-x-2">
                    <UserInfo name={o?.name} />
                    <Divider variant="vertical" className="h-full" />
                    <p className="text-sm font-medium text-action-tertiary">
                      {truncate(o?.address)}
                    </p>
                  </div>
                  <button onClick={() => handleOptionClick(o?.address, o.type)}>
                    <XMarkIcon className="h-3 w-3 fill-icon-tertiary" />
                  </button>
                </div>
              ))}
              {selectedOption.length > 3 && (
                <p className="text-xs text-muted">{`+${
                  selectedOption?.length - 3
                } Addresses`}</p>
              )}
              {selectedOption.length === 0 && (
                <p className="text-muted">{placeholder}</p>
              )}
            </div>
          )}

          {!selectedOption && (
            <p className={ERROR_TEXT_CLASS_NAMES[String(Boolean(error))]}>
              {placeholder}
            </p>
          )}
        </div>
      </SelectWrapper>
      {isOpen && (
        <div className="absolute right-0 z-20 mt-3 flex h-160 w-full flex-col items-start space-y-2 overflow-scroll rounded-md bg-primary py-2 shadow-lg">
          {selectAllOptions?.map((o) => (
            <WhiteListAddressSelectOption
              key={o.value}
              option={o}
              checked={selectedItems[o.value!]}
              onClick={() => handleOptionClick(o.value!, o.type)}
              selectedValues={value ?? []}
            />
          ))}
          <span className="flex-1 px-4 text-xs font-medium text-muted">
            Internal Addresses
          </span>
          {addressSelectOptions
            ?.filter((opt) => opt?.type === SelectOptionType.INTERNAL_ADDRESS)
            ?.map((o) => (
              <WhiteListAddressSelectOption
                key={o.address}
                option={o}
                checked={isAddressSelected(o)}
                onClick={handleOptionClick}
                selectedValues={value ?? []}
              />
            ))}
          <span className="px-4 text-xs font-medium text-muted">Groups</span>
          {groupSelectOptions?.map((o) => (
            <WhiteListAddressSelectOption
              key={o.value}
              option={o}
              checked={isGroupSelected(o)}
              onClick={() => onGroupSelect(o)}
              selectedValues={value ?? []}
            />
          ))}
          <span className="px-4 text-xs font-medium text-muted">
            All Contacts
          </span>
          {contactSelectOptions?.map((o) => (
            <WhiteListAddressSelectOption
              key={o.address}
              option={o}
              checked={isAddressSelected(o)}
              onClick={handleOptionClick}
              selectedValues={value ?? []}
            />
          ))}
        </div>
      )}
    </div>
  );
};
