import { useOrganizationWalletGroups } from "../../address-book/hooks/useOrganizationWalletGroups";
import { useOrganizationWallets } from "../../address-book/hooks/useOrganizationWallets";
import {
  CompactSafeFieldsFragment,
  ExternalWallet,
  InternalWallet,
  WalletGroup,
} from "../../gql/generated/graphql";
import { useOrganizationSafesCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { truncate } from "../../utils";
import { AddressType } from "../../utils/addresses";
import { SafeIcon } from "../assets";
import { OpenBookIcon } from "../assets/OpenBookIcon";
import { Avatar } from "./Avatar";
import { SelectInput } from "./Select";
import { UsersIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { FC, useCallback, useMemo } from "react";

//
// #region MultiSelectAddressChip
//

export const MultiSelectAddressChip = ({
  onRemove,
  option,
}: Readonly<{ onRemove?: () => void; option: AddressSelectType | null }>) => {
  const address = getAddressByTypename(option);
  const name = option?.name ?? "";
  return (
    <div className="flex items-center gap-2 rounded-md bg-secondary px-xs py-3xs">
      <p className="text-xs text-body ">{name}</p>
      <p className="text-secondary">|</p>
      <p className="text-xs font-medium text-body">{address} </p>
      <button onClick={onRemove}>
        <XMarkIcon />
      </button>
    </div>
  );
};

//
// #endregion MultiSelectAddressChip
// #region AddressOption
//

export const AddressOption: FC<Readonly<{ opt: AddressSelectType }>> = ({
  opt,
}) => {
  if (opt.__typename === "WalletGroup") {
    return (
      <div className="flex items-center gap-2">
        <UsersIcon className="h-5 w-5" />
        <p className="text-sm font-medium text-body">{opt.name}</p>
        <p className="text-sm text-muted">{opt.wallets.length} wallets </p>
      </div>
    );
  }

  if (opt.__typename === "Safe") {
    return (
      <div className="flex items-center gap-2">
        <SafeIcon className="h-5 w-5" />

        <p className="text-sm text-action-tertiary">{opt.name}</p>
        <p className="text-sm text-action-secondary-hover">|</p>
        <p className="text-sm font-medium text-action-tertiary">
          {truncate(opt.safeAddress)}
        </p>
      </div>
    );
  }
  if (opt.__typename === "InternalWallet") {
    return (
      <div className="flex items-center gap-2">
        <Avatar size="xs" />

        <p className="text-sm text-action-tertiary">
          {opt.contact.firstName} {opt.contact.lastName}
        </p>
        <p className="text-sm text-action-secondary-hover">|</p>
        <p className="text-sm font-medium text-action-tertiary">
          {truncate(opt.address)}
        </p>
      </div>
    );
  }

  if (opt.__typename === "ExternalWallet")
    return (
      <div className="flex items-center gap-2">
        <OpenBookIcon className="h-5 w-5" />

        <p className="text-sm text-action-tertiary">{opt.name}</p>
        <p className="text-sm text-action-secondary-hover">|</p>
        <p className="text-sm font-medium text-action-tertiary">
          {truncate(opt.address)}
        </p>
      </div>
    );

  return <>{opt.name}</>;
};

//
// #endregion AddressOption
// #region AddressSelect
//

export type AddressSelectType =
  | AddressType
  | CompactSafeFieldsFragment
  | WalletGroup;

type BaseProps = Readonly<{
  /** Filter which addresses to show */
  readonly filter?: Readonly<{
    /** Show internal wallets */
    readonly internal?: boolean;
    /** Show external wallets */
    readonly external?: boolean;
    /** Show safes */
    readonly safes?: boolean;
    /** Show wallets groups */
    readonly groups?: boolean;
  }>;
  /** Placeholder of the Select */
  readonly placeholder?: string;
  /** Classname of the Select */
  readonly className?: string;
  /** Show the label */
  readonly showLabel?: boolean;
  /** Is the Select disabled */
  readonly disabled?: boolean;
  /** Id of values to exclude */
  readonly valuesToExclude?: string[];
}>;

type SingleProps = BaseProps & {
  /** The value of the Select. It can be multiple */
  readonly value?: AddressSelectType | undefined;
  /** Handle the change of the Select */
  readonly onChange?: (value: AddressSelectType | undefined) => void;
  /** Is it a multiple selector */
  readonly multiple?: false;
};

type MultipleProps = BaseProps & {
  /** The value of the Select. It can be multiple */
  readonly value: AddressSelectType[] | undefined;
  /** Handle the change of the Select */
  readonly onChange?: (value: AddressSelectType[] | undefined) => void;
  /** Is it a multiple selector */
  readonly multiple: true;
};

export type AddressSelectProps = SingleProps | MultipleProps;
/**
 * `AddressSelect` component
 * This component is a Select that allows selecting addresses, safes, and wallet groups.
 *
 * It has a filter to show only the addresses that you want.
 *
 * It can be multiple. This means that you can select multiple addresses.
 *
 * @example
 * ```tsx
 *
 * const [val, setVal] = useState<AddressSelectType | AddressSelectType[] | undefined>([]);
 *
 * <AddressSelect
 *  onChange={setVal}
 *  value={val}
 *  filter={{
 *    safes: true,
 *    internal: true,
 *    external: true,
 *    groups: true,
 *  }}
 *  multiple
 * />
 * ```
 */
export const AddressSelect: FC<AddressSelectProps> = ({
  filter = { external: true, groups: true, internal: true, safes: false },
  value,
  onChange,
  multiple,
  placeholder,
  className,
  showLabel,
  disabled,
  valuesToExclude,
}) => {
  const { wallets: orgWallets } = useOrganizationWallets();
  const { safes } = useOrganizationSafesCompact();
  const { walletGroups: addressesGroups } = useOrganizationWalletGroups();

  /** Options applying filters */
  const options = useMemo((): AddressSelectType[] => {
    let opts: AddressSelectType[] = [];
    if (!filter || !orgWallets) return opts;

    if (filter.internal) {
      opts = [
        ...(orgWallets.filter(
          (x) => x.__typename === "InternalWallet",
        ) as InternalWallet[]),
      ];
    }

    if (filter.external) {
      opts = [
        ...opts,
        ...(orgWallets.filter(
          (x) => x.__typename === "ExternalWallet",
        ) as ExternalWallet[]),
      ];
    }

    if (filter.safes && safes) {
      opts = [...opts, ...safes];
    }

    if (filter.groups && addressesGroups) {
      opts = [...opts, ...addressesGroups];
    }

    return opts.filter((x) => {
      if (!valuesToExclude) return true;
      const id = getAddressIdByTypename(x);
      if (valuesToExclude.includes(id)) return false;
      return true;
    });
  }, [orgWallets, filter, safes, addressesGroups, valuesToExclude]);

  const selectOptions = useMemo(
    () =>
      options.map((opt) => ({
        value: getAddressIdByTypename(opt),
        label: <AddressOption opt={opt} />,
      })),
    [options],
  );

  const getValueById = useCallback(
    (val: string) => {
      const option = options.find((x) => getAddressIdByTypename(x) === val);
      return option ? option : null;
    },
    [options],
  );

  const handleChange = useCallback(
    (val: string | string[]) => {
      if (!onChange) return;
      if (multiple) {
        const values = options.filter((x) =>
          val.includes(getAddressIdByTypename(x)),
        );
        onChange(values);
      } else {
        const value = options.find((x) => getAddressIdByTypename(x) === val);
        onChange(value);
      }
    },
    [onChange, options, multiple],
  );

  const multipleSelectValue = useMemo(() => {
    if (!value || !multiple) return [];

    return value.map((v) => getAddressIdByTypename(v));
  }, [value, multiple]);

  const singleSelectValue = useMemo(() => {
    if (!value || multiple) return undefined;

    return getAddressIdByTypename(value);
  }, [value, multiple]);

  if (multiple) {
    return (
      <SelectInput
        options={selectOptions}
        value={multipleSelectValue}
        onChange={handleChange}
        multiple
        placeholder={placeholder ?? "Select an address"}
        renderChip={(val, onRemove) => {
          const value = getValueById(val);
          return <MultiSelectAddressChip onRemove={onRemove} option={value} />;
        }}
        showLabel={showLabel}
        disabled={disabled}
        className={className}
      />
    );
  }
  return (
    <SelectInput
      options={selectOptions}
      value={singleSelectValue}
      onChange={handleChange}
      placeholder={placeholder ?? "Select an address"}
      className={className}
      showLabel={showLabel}
      disabled={disabled}
      noResultPlaceholder="No address found."
    />
  );
};

/** Get the id of the option
 *
 * This changes depending on the type of the option.
 */
function getAddressIdByTypename(val: AddressSelectType): string {
  if (val.__typename === "Safe") return val.safeId;

  if (
    val.__typename === "ExternalWallet" ||
    val.__typename === "InternalWallet"
  )
    return val.walletId;

  return "";
}

/** Get the address of the option
 *
 * This changes depending on the type of the option.
 */
function getAddressByTypename(val: AddressSelectType | null): string {
  if (!val) return "";
  if (val.__typename === "Safe") return truncate(val.safeAddress);

  if (
    val.__typename === "ExternalWallet" ||
    val.__typename === "InternalWallet"
  )
    return truncate(val.address);

  if (val.__typename === "WalletGroup") return `${val.wallets.length} wallets`;

  return "";
}

//
// #endregion AddressSelect
//
