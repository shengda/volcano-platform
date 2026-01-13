import { Checkbox } from "../components/ui/Checkbox";
import { ContactType, CreateContactInput } from "../gql/generated/graphql";
import { useInvalidateQueries } from "../hooks/queries/useInvalidateQueries";
import { useNavigateOrg, useOrganization } from "../organization";
import { Button, Card, InputText, MAX_NAME_LENGTH, TrashIcon } from "../ui";
import { NetworkMultiSelect } from "../ui/components/NetworkMultiSelect";
import { PageWrapper } from "../ui/components/PageWrapper";
import { useCustomForm } from "../utils/hooks/useCustomForm";
import { useCustomFieldArray } from "../utils/hooks/useCustomFormArray";
import { AddContactForm } from "./components/AddContactForm";
import { useCreateContact } from "./hooks/useCreateContact";
import { useOrganizationWallets } from "./hooks/useOrganizationWallets";
import { AddContactFormDataType, ContactEntity, WalletForm } from "./types";
import { Email } from "@fountain/common/src/Email";
import { Undefined } from "@fountain/common/src/Undefined";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon } from "@heroicons/react/16/solid";
import { PlusIcon } from "@heroicons/react/20/solid";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

export const CreateContactView = () => {
  const navigate = useNavigateOrg();

  const { invalidateContacts } = useInvalidateQueries();

  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const { orgId = "" } = useOrganization();
  const { wallets: orgWallets } = useOrganizationWallets();
  const createContact = useCreateContact();
  const { formValues, handleChange } = useCustomForm<AddContactFormDataType>({
    defaultValues: {
      contactEntity: ContactEntity.INDIVIDUAL,
      contactType: ContactType.Internal,
      email: "",
      firstName: "",
      lastName: "",
      description: "",
    },
  });

  const defaultElement = {
    walletName: "",
    walletAddress: "",
    chainIds: [ChainId.ANY_CHAIN_ID],
    groups: [],
  };

  const {
    formFields: wallets,
    handleChange: walletChange,
    appendField,
    removeField,
  } = useCustomFieldArray<WalletForm>({
    defaultValues: [defaultElement],
    defaultNewElement: defaultElement,
  });

  const handleWalletInputValChange =
    (key: keyof WalletForm, i: number) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      walletChange(key, i)(e.target.value);
    };

  const handleWalletNetworkChange = (i: number) => (chainIds: ChainId[]) => {
    walletChange("chainIds", i)(chainIds);
  };

  const handleCheckAllowAll = (i: number, isChecked: boolean) => {
    if (isChecked) {
      handleWalletNetworkChange(i)([ChainId.ANY_CHAIN_ID]);
    } else {
      handleWalletNetworkChange(i)([]);
    }
  };

  const allNetworksAllowed = (i: number) => {
    if (!wallets[i]?.chainIds) return false;
    return wallets[i]?.chainIds.includes(ChainId.ANY_CHAIN_ID);
  };

  // Submit form with all validations
  const handleSubmit = useCallback(async () => {
    const email = Email.ofString(formValues.email ?? "");
    if (Undefined.isNullish(email)) {
      toast.error("Invalid email address");
      return;
    }

    if (!formValues.firstName || !formValues.lastName) {
      toast.error("First name and last name are required");
      return;
    }

    const contact: CreateContactInput = {
      contactType: formValues.contactType,
      organizationId: orgId,
    };

    if (formValues.contactEntity === ContactEntity.INDIVIDUAL) {
      contact.individualContactInput = {
        email,
        firstName: formValues.firstName,
        lastName: formValues.lastName,
      };
    }

    if (formValues.contactEntity === ContactEntity.COMPANY) {
      if (!formValues.companyName || !formValues.companyAddress) {
        toast.error("Company name and address are required");
        return;
      }

      contact.organizationContactInput = {
        contactPersonEmail: email,
        contactPersonFirstName: formValues.firstName,
        contactPersonLastName: formValues.lastName,
        orgAddress: formValues.companyName,
        orgName: formValues.companyAddress,
      };
    }

    const walletsInput = wallets.map((wallet) => ({
      name: wallet.walletName,
      address: Address.ofStringOrThrow(wallet.walletAddress),
      chainIds: wallet.chainIds,
      organizationId: orgId,
    }));

    const result = await createContact({
      contact,
      wallets: walletsInput,
    });

    if (result) {
      invalidateContacts();
      toast.success("Contact created successfully");
      navigate("/address-book");
    } else {
      toast.error("Failed to create contact");
    }
  }, [createContact, formValues, orgId, wallets, navigate, invalidateContacts]);

  const inUseWallets = useMemo(() => {
    return orgWallets.map((wallet) => String(wallet.address));
  }, [orgWallets]);

  const isButtonDisabled = useMemo(() => {
    return (
      !formValues.email ||
      !formValues.firstName ||
      !formValues.lastName ||
      !wallets.some((wallet) => wallet.walletName && wallet.walletAddress) ||
      (formValues.contactEntity === ContactEntity.COMPANY &&
        (!formValues.companyName || !formValues.companyAddress)) ||
      wallets.some(
        (wallet) => Address.ofString(wallet.walletAddress) === undefined,
      ) ||
      wallets.some((wallet) => inUseWallets.includes(wallet.walletAddress)) ||
      wallets.some((wallet) => wallet.chainIds.length === 0)
    );
  }, [formValues, wallets, inUseWallets]);

  return (
    <PageWrapper
      title=""
      breadcrumbs={[
        {
          link: "/address-book",
          title: "Address Book",
        },
        {
          link: "/address-book/create-contact",
          title: "Create Contact",
        },
      ]}
    >
      <div className="flex w-full justify-center">
        <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-2/5">
          <AddContactForm formValues={formValues} handleChange={handleChange} />
          <Card>
            <div className="border-b border-secondary pb-3">
              <span className="font-semibold text-headings">
                Wallets{" "}
                <span className="text-sm font-normal text-muted">
                  (At least one wallet required)
                </span>
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-sm border-secondary">
              {wallets.map((wallet, index) => {
                const isWalletInUse = inUseWallets.includes(
                  wallet.walletAddress,
                );

                const isInvalidAddress =
                  focusedIndex !== index &&
                  Address.ofString(wallet.walletAddress) === undefined &&
                  wallet.walletAddress !== "";
                return (
                  <div
                    key={index}
                    className={twMerge(
                      "flex w-full flex-1 flex-col gap-xs border-b border-primary pb-3",
                    )}
                  >
                    <InputText
                      placeholder="Wallet Name"
                      value={wallet.walletName}
                      className="h-14"
                      onChange={handleWalletInputValChange("walletName", index)}
                      maxLength={MAX_NAME_LENGTH}
                    />
                    <InputText
                      placeholder="Wallet Address"
                      value={wallet.walletAddress}
                      className="h-14"
                      onChange={handleWalletInputValChange(
                        "walletAddress",
                        index,
                      )}
                      onBlur={() => setFocusedIndex(null)}
                      onFocus={() => setFocusedIndex(index)}
                      error={isWalletInUse || isInvalidAddress}
                      errorText={
                        isWalletInUse
                          ? "Wallet address is already in use"
                          : isInvalidAddress
                            ? "Invalid wallet address"
                            : undefined
                      }
                    />
                    <p className="text-sm font-medium">Specify networks:</p>
                    <NetworkMultiSelect
                      values={wallet.chainIds}
                      onValueChange={handleWalletNetworkChange(index)}
                      disabled={allNetworksAllowed(index)}
                    />
                    <label className="flex cursor-pointer items-center text-sm leading-none text-headings">
                      <Checkbox
                        checked={allNetworksAllowed(index)}
                        onCheckedChange={(isChecked: boolean) => {
                          handleCheckAllowAll(index, isChecked);
                        }}
                        className="mr-2"
                      />
                      <span className="cursor-pointer select-none">
                        Allow all supported networks
                      </span>
                    </label>
                    {index !== 0 && (
                      <Button
                        variant="filled"
                        LeftIcon={<TrashIcon className="size-3.5" />}
                        className="border-error bg-red-500 hover:bg-red-500"
                        size="xs"
                        onClick={() => removeField(index)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
            <Button
              LeftIcon={<PlusIcon className="size-4" />}
              onClick={appendField}
              size="xs"
              className="mt-3"
            >
              {" "}
              Add Wallet{" "}
            </Button>
          </Card>
          <div className="flex w-full items-center justify-end gap-sm">
            {isButtonDisabled && (
              <p className="text-xs font-medium text-muted">
                Fill in all required fields to create a contact
              </p>
            )}
            <Button
              onClick={handleSubmit}
              size="sm"
              LeftIcon={<CheckIcon className="size-4" />}
              disabled={isButtonDisabled}
            >
              Create Contact
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
