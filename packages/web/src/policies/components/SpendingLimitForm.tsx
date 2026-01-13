import { AdvancedAddressSelect } from "../../components/AdvancedAddressSelect";
import { Checkbox } from "../../components/ui/Checkbox";
import { OrganizationSafeCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { Button, Card, Divider } from "../../ui";
import { AddressType } from "../../utils/addresses";
import { SpendingLimitRuleType } from "../utils.policies";
import { SpendingLimitActions } from "./PolicyBuilder";
import { SpendingLimitConditionsTable } from "./RuleDetailsCard";
import { ALLOW_ALL_ADDRESS, AllowAllAddress } from "@fountain/protocol-sdk";
import { PlusIcon } from "@heroicons/react/16/solid";

export const SpendingLimitForm = ({
  rule,
  onChangeWhitelistedAddresses,
  safe,
  onAddSpendingLimit,
  onChangeSpendingLimit,
}: Readonly<{
  rule: SpendingLimitRuleType;
  safe: OrganizationSafeCompact | undefined;
  onChangeWhitelistedAddresses: (
    value: AddressType[] | AllowAllAddress,
  ) => void;
  onAddSpendingLimit: () => void;
  onChangeSpendingLimit: (
    slId: string,
    keyToUpdate: SpendingLimitActions,
    newValue: string,
  ) => void;
}>) => {
  const handleCheckAllowAll = (isChecked: boolean) => {
    if (isChecked) {
      onChangeWhitelistedAddresses(ALLOW_ALL_ADDRESS);
    } else {
      onChangeWhitelistedAddresses([]);
    }
  };
  return (
    <>
      <div className="flex justify-start gap-3">
        <AdvancedAddressSelect
          multiple
          placeholder="Select whitelisted address"
          value={
            rule.whitelistedAddresses === ALLOW_ALL_ADDRESS
              ? []
              : (rule.whitelistedAddresses as AddressType[])
          }
          onChange={onChangeWhitelistedAddresses}
          filter={(a) =>
            !(a.__typename === "Safe" && a.safeAddress === safe?.safeAddress)
          }
          className="border-none py-2"
          disabled={rule.whitelistedAddresses === ALLOW_ALL_ADDRESS}
        />
        <div className="flex items-center justify-center space-x-2 rounded-md bg-white pl-5">
          <label className="flex cursor-pointer items-center text-sm leading-none text-headings">
            <Checkbox
              checked={rule.whitelistedAddresses === ALLOW_ALL_ADDRESS}
              onCheckedChange={handleCheckAllowAll}
              className="mr-4"
            />
            <span className="cursor-pointer select-none">
              Allow any address
            </span>
          </label>
        </div>
      </div>
      <Divider className="bg-action-disabled" />
      <Card className="flex flex-col gap-xs">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-headings">Conditions</p>
          <Button
            variant="outlined"
            RightIcon={<PlusIcon className="size-4" />}
            size="xs"
            onClick={onAddSpendingLimit}
          >
            Add
          </Button>
        </div>

        <Divider />

        <SpendingLimitConditionsTable
          data={rule.conditions.map((c) => ({
            ...c,
            asset: rule.asset?.address ?? "",
          }))}
          onChange={onChangeSpendingLimit}
          isEditing
          ownersLength={safe && safe.ownerAddresses.length + 1}
        />
      </Card>
    </>
  );
};
