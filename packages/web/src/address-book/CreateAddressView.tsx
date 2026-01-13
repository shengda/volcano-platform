import { Checkbox } from "../components/ui/Checkbox";
import { useNavigateOrg } from "../organization";
import { Button, Card, InputText, MAX_NAME_LENGTH } from "../ui";
import { NetworkMultiSelect } from "../ui/components/NetworkMultiSelect";
import { PageWrapper } from "../ui/components/PageWrapper";
import { useCustomForm } from "../utils/hooks/useCustomForm";
import { ContactSelect } from "./components/ContactSelect";
import { useCreateWallet } from "./hooks/useCreateWallet";
import { useOrganizationWallets } from "./hooks/useOrganizationWallets";
import { AddAddressFormData } from "./types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { CheckIcon } from "@heroicons/react/16/solid";
import { ChangeEvent, useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

export const CreateAddressView = () => {
  const [isAddressFocused, setIsAddressFocused] = useState(false);
  const { wallets: orgWallets, loading } = useOrganizationWallets();
  const navigate = useNavigateOrg();
  const { createWallet, loading: creatingWallet } = useCreateWallet();

  const { formValues, handleChange } = useCustomForm<AddAddressFormData>({
    defaultValues: {
      contact: "",
      walletName: "",
      walletAddress: "",
      depositDestination: "",
      groups: [],
      signing: "",
      chainIds: [ChainId.ANY_CHAIN_ID],
    },
  });

  const inUseWallets = useMemo(() => {
    return orgWallets.map((wallet) => String(wallet.address));
  }, [orgWallets]);

  const handleInputValChange =
    (key: keyof AddAddressFormData) =>
    (e: ChangeEvent<HTMLInputElement> | string | undefined) => {
      if (e === undefined) {
        return handleChange(key)("");
      }
      if (typeof e === "string") {
        return handleChange(key)(e);
      }

      return handleChange(key)(e.target.value);
    };

  const handleCheckAllowAll = (isChecked: boolean) => {
    if (isChecked) {
      handleChange("chainIds")([ChainId.ANY_CHAIN_ID]);
    } else {
      handleChange("chainIds")([]);
    }
  };

  const allNetworksAllowed = formValues.chainIds.includes(ChainId.ANY_CHAIN_ID);

  const isAddressInUse = useMemo(() => {
    return inUseWallets.includes(formValues.walletAddress);
  }, [formValues.walletAddress, inUseWallets]);

  const isValidAddress = useMemo(() => {
    return Address.ofString(formValues.walletAddress);
  }, [formValues.walletAddress]);

  const showInvalidAddressError = useMemo(() => {
    return (
      !isAddressFocused &&
      isValidAddress === undefined &&
      formValues.walletAddress !== ""
    );
  }, [isAddressFocused, isValidAddress, formValues.walletAddress]);

  const isButtonDisabled = useMemo(() => {
    return (
      !formValues.contact ||
      !formValues.walletName ||
      !formValues.chainIds.length ||
      isAddressInUse ||
      isValidAddress === undefined
    );
  }, [
    formValues.contact,
    formValues.walletName,
    formValues.chainIds,
    isAddressInUse,
    isValidAddress,
  ]);

  const handleSubmit = useCallback(async () => {
    const address = Address.ofString(formValues.walletAddress);
    if (address === undefined) {
      toast.error("Invalid wallet address");
      return;
    }

    const wallet = await createWallet({
      address: address,
      name: formValues.walletName,
      contactId: formValues.contact,
      chainIds: formValues.chainIds,
    });

    if (wallet) {
      toast.success("Wallet created successfully");
      navigate(`/address-book/address/${wallet.walletId}`);
    }
  }, [createWallet, formValues, navigate]);

  return (
    <PageWrapper
      title=""
      loading={loading}
      breadcrumbs={[
        {
          link: "/address-book",
          title: "Address Book",
        },
        {
          link: "/address-book/create-contact",
          title: "Create Address",
        },
      ]}
      actions={[
        <div className="flex items-center gap-sm">
          {isButtonDisabled && (
            <p className="text-xs font-medium text-muted">
              Fill in all required fields to create a contact
            </p>
          )}
          <Button
            onClick={handleSubmit}
            size="sm"
            LeftIcon={<CheckIcon className="size-4" />}
            disabled={isButtonDisabled || creatingWallet}
            loading={creatingWallet}
          >
            Create Wallet
          </Button>
        </div>,
      ]}
    >
      <div className="flex w-full justify-center">
        <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-2/5">
          <Card className={twMerge("flex flex-col space-y-4")}>
            <div className="border-b border-secondary pb-3">
              <span className="font-semibold text-headings">
                Wallet Details
              </span>
            </div>
            <ContactSelect
              value={formValues.contact}
              onChange={handleInputValChange("contact")}
            />
            <InputText
              value={formValues?.walletName}
              onChange={handleInputValChange("walletName")}
              placeholder="Wallet name"
              className="h-14"
              maxLength={MAX_NAME_LENGTH}
            />
            <InputText
              value={formValues?.walletAddress}
              onChange={handleInputValChange("walletAddress")}
              placeholder="Wallet address"
              className="h-14"
              error={isAddressInUse || showInvalidAddressError}
              errorText={
                isAddressInUse
                  ? "Wallet address already in use"
                  : showInvalidAddressError
                    ? "Invalid wallet address"
                    : undefined
              }
              onBlur={() => setIsAddressFocused(false)}
              onFocus={() => setIsAddressFocused(true)}
            />
            <NetworkMultiSelect
              values={formValues.chainIds}
              onValueChange={(chainIds) => handleChange("chainIds")(chainIds)}
              disabled={allNetworksAllowed}
            />
            <label className="flex cursor-pointer items-center text-sm leading-none text-headings">
              <Checkbox
                checked={allNetworksAllowed}
                onCheckedChange={handleCheckAllowAll}
                className="mr-2"
              />
              <span className="cursor-pointer select-none">
                Allow all supported networks
              </span>
            </label>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
