import { AdvancedAddressSelect } from "../components/AdvancedAddressSelect";
import { useInvalidateQueries } from "../hooks/queries/useInvalidateQueries";
import { cn } from "../lib/utils";
import { useNavigateOrg } from "../organization";
import { getAddressIdByTypename } from "../policies/utils.policies";
import { Button, Card, InputText, MAX_NAME_LENGTH } from "../ui";
import { PageWrapper } from "../ui/components/PageWrapper";
import { AddressType } from "../utils/addresses";
import { useCreateAddressGroup } from "./hooks/useCreateAddressGroup";
import { useOrganizationWalletGroups } from "./hooks/useOrganizationWalletGroups";
import { CheckIcon } from "@heroicons/react/16/solid";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";

export const CreateAddressGroupView = () => {
  const { invalidateWalletGroups } = useInvalidateQueries();

  const navigate = useNavigateOrg();
  const createAddressGroup = useCreateAddressGroup();
  const { walletGroups } = useOrganizationWalletGroups();
  const [groupName, setGroupName] = useState<string>("");
  const [selectedAddresses, setSelectedAddresses] = useState<AddressType[]>([]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!groupName) {
        toast.error("Group name is required");
        return;
      }

      if (!selectedAddresses.length) {
        toast.error("Select at least one address");
        return;
      }

      const result = await createAddressGroup({
        name: groupName,
        addressIds: selectedAddresses.map(getAddressIdByTypename),
      });

      if (!result) {
        toast.error("There was an error creating the address group");
        return;
      }

      invalidateWalletGroups();
      toast.success("Address group created successfully");
      navigate(`/address-book/address-group/${result}`);
    },
    [
      groupName,
      selectedAddresses,
      createAddressGroup,
      navigate,
      invalidateWalletGroups,
    ],
  );

  const existentGroupsNames = useMemo(() => {
    return walletGroups.map((w) => w.name);
  }, [walletGroups]);

  const isSameName = useMemo(
    () => existentGroupsNames.includes(groupName),
    [existentGroupsNames, groupName],
  );

  const isButtonDisabled = useMemo(() => {
    return selectedAddresses.length === 0 || !groupName;
  }, [selectedAddresses, groupName]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        {
          link: "/address-book",
          title: "Address Book",
        },
        {
          link: "/address-book/create-address-book",
          title: "Create Address Group",
        },
      ]}
      actions={[
        <div className="flex items-center gap-sm">
          {isButtonDisabled && (
            <p className="text-xs font-medium text-muted">
              Fill in all required fields to create a contact
            </p>
          )}
        </div>,
      ]}
    >
      <form className="flex w-full justify-center" onSubmit={handleSubmit}>
        <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-2/5">
          <Card className={cn("flex flex-col space-y-4")}>
            <div className="border-b border-secondary pb-3">
              <span className="font-semibold text-headings">Details</span>
            </div>

            <InputText
              placeholder="Group Name"
              required
              onChange={(e) => setGroupName(e.target.value)}
              error={isSameName}
              errorText="Group name is in use."
              maxLength={MAX_NAME_LENGTH}
            />

            <AdvancedAddressSelect
              multiple
              className="border-primary"
              value={selectedAddresses}
              onChange={setSelectedAddresses}
              filter={(a) => !(a.__typename === "Safe")}
            />
          </Card>

          <Button
            size="sm"
            LeftIcon={<CheckIcon className="size-4 fill-icon-secondary" />}
            disabled={isButtonDisabled}
            className="w-full"
            type="submit"
          >
            Create Address Group
          </Button>
        </div>
      </form>
    </PageWrapper>
  );
};
