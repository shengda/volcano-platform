import { truncate } from "../../utils";
import { noop } from "../../utils/hooks/helper.ts";
import { Accordion } from "./Accordion.tsx";
import { Checkbox } from "./Checkbox.tsx";
import { Divider } from "./Divider.tsx";
import { NetworkInfo } from "./NetworkInfo.tsx";
import { UserInfo } from "./UserInfo.tsx";
import {
  Option,
  selectAllOptionTypes,
  SelectOptionType,
} from "./WhitelistAddressSelect.types.tsx";
import React from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  option: Option;
  checked?: boolean;
  onClick: (option: string, type: SelectOptionType) => void;
  selectedValues: string[];
};

const getAddressLabel = (
  option: Option,
  onClick: (option: string, type: SelectOptionType) => void,
  value: string[],
  checked?: boolean,
) => {
  const { name, address, isTeamMember, accounts } = option;

  const handleClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    address: string,
    type: SelectOptionType,
  ) => {
    e.stopPropagation();
    onClick(address, type);
  };

  const label = (
    <div className="flex flex-1 items-center">
      <div className="flex h-full w-full flex-1 items-center space-x-2">
        <UserInfo
          classes={{
            userName: twMerge(
              "text-sm font-medium",
              checked && "font-semibold",
            ),
          }}
          name={name ?? ""}
        />
        <Divider variant="vertical" className="h-2" />
        <p className="text-sm text-body">{truncate(address ?? "")}</p>
      </div>
      {isTeamMember && (
        <span className="text-2xs text-action-tertiary">Team Member</span>
      )}
    </div>
  );

  if (accounts?.length) {
    return (
      <Accordion
        classes={{
          root: "p-0 rounded-none flex-1",
          iconClass: "!size-5",
        }}
        label={label}
      >
        <div className="flex flex-col">
          {accounts?.map((account) => (
            <div
              onClick={(e) =>
                handleClick(e, account.address!, SelectOptionType.ACCOUNT)
              }
              tabIndex={-1}
              key={account?.address}
              className={twMerge(
                "flex h-full w-full cursor-pointer items-center px-1 py-3",
                "hover:bg-action-tertiary-hover hover:text-action-tertiary",
              )}
            >
              <Checkbox
                onChange={noop}
                size="sm"
                checked={value.includes(account?.address)}
              />
              <div className="flex h-full w-full flex-1 items-center space-x-2">
                <NetworkInfo
                  classes={{
                    networkName: twMerge(
                      "text-xs font-medium",
                      checked && "font-semibold",
                    ),
                  }}
                  name={account?.name ?? ""}
                />
                <Divider variant="vertical" className="h-2" />
                <p className="text-2xs text-body">
                  {truncate(account?.address ?? "")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Accordion>
    );
  } else {
    return label;
  }
};

const getRenderLabel = (
  option: Option,
  onClick: (option: string, type: SelectOptionType) => void,
  value?: string[],
  checked?: boolean,
) => {
  const { type, Icon, label, groupAddress } = option;
  if (selectAllOptionTypes.includes(type)) {
    return (
      <div className="flex items-center space-x-4">
        {!!Icon && (
          <Icon
            className={twMerge(
              "size-4 text-action-tertiary",
              checked && "!text-body",
            )}
          />
        )}
        <span
          className={twMerge(
            "text-sm font-medium text-body",
            checked && "font-semibold",
          )}
        >
          {label}
        </span>
      </div>
    );
  }
  if (
    [
      SelectOptionType.INTERNAL_ADDRESS,
      SelectOptionType.EXTERNAL_ADDRESS,
      SelectOptionType.CONTACT,
      SelectOptionType.GROUP_ADDRESS,
    ].includes(type)
  ) {
    return getAddressLabel(option, onClick, value ?? [], checked);
  }
  return (
    <div className="flex w-full items-center space-x-4">
      <span className="flex-1 text-start text-xs font-medium text-body">
        {label}
      </span>
      <span className="text-2xs text-action-tertiary">{`${groupAddress?.length} Addresses`}</span>
    </div>
  );
};

export const WhiteListAddressSelectOption = ({
  option,
  checked = false,
  onClick,
  selectedValues,
}: Props) => {
  const handleClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.stopPropagation();
    onClick(option.address!, option?.type);
  };

  return (
    <div
      onClick={handleClick}
      tabIndex={-1}
      className={twMerge(
        "flex h-full w-full cursor-pointer items-start px-4 py-3",
        !option?.accounts?.length &&
          "items-center hover:bg-action-tertiary-hover hover:text-action-tertiary",
      )}
    >
      <div className="flex items-center justify-center p-1">
        <Checkbox size="sm" checked={checked} onChange={noop} />
      </div>
      {getRenderLabel(option, onClick, selectedValues, checked)}
    </div>
  );
};
