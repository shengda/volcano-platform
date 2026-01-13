import { useCreateWallet } from "../../address-book/hooks/useCreateWallet";
import { useCurrentUserContact } from "../../address-book/hooks/useCurrentUserContact";
import { useOrganizationWallets } from "../../address-book/hooks/useOrganizationWallets";
import { useAuth } from "../../auth";
import { Checkbox } from "../../components/ui/Checkbox";
import { Input } from "../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { InternalWallet } from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useNavigateOrg, useOrganization } from "../../organization";
import {
  ReviewTransactionCard,
  ReviewTransactionModal,
} from "../../transactions/components/ReviewTransactionModal";
import {
  Button,
  Card,
  Divider,
  InputText,
  MAX_NAME_LENGTH,
  SelectInput,
} from "../../ui";
import {
  AddressSelect,
  AddressSelectType,
} from "../../ui/components/AddressSelect";
import { NetworkMultiSelect } from "../../ui/components/NetworkMultiSelect";
import { NetworkSelect } from "../../ui/components/NetworkSelect";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { MinimalInternalWallet } from "../../utils/addresses";
import { useCreateSafe } from "../hooks/useCreateSafe";
import { deployNewSafe } from "@fountain/protocol-sdk";
import {
  getNetworkByChainId,
  SUPPORTED_NETWORKS,
} from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  CheckIcon,
  PlusIcon,
  QuestionMarkCircleIcon,
  TrashIcon,
  WalletIcon,
} from "@heroicons/react/16/solid";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { useAccount } from "wagmi";

//
// #region Register Address {{{
//

const RegisterAddressCard = () => {
  const { createWallet, loading } = useCreateWallet();
  const currentContact = useCurrentUserContact();
  const { address: walletAddress } = useAccount();
  const [addressName, setAddressName] = useState("");
  const [selectedNetworks, setSelectedNetworks] = useState<ChainId[]>([
    ChainId.ANY_CHAIN_ID,
  ]);
  const allNetworksAllowed = selectedNetworks.includes(ChainId.ANY_CHAIN_ID);
  const { user } = useAuth();

  const handleCheckAllowAll = (isChecked: boolean) => {
    if (isChecked) {
      setSelectedNetworks([ChainId.ANY_CHAIN_ID]);
    } else {
      setSelectedNetworks([]);
    }
  };

  const onSubmit = async () => {
    if (
      !walletAddress ||
      !user ||
      !currentContact ||
      !selectedNetworks.length
    ) {
      return;
    }

    await createWallet({
      address: Address.ofStringOrThrow(walletAddress),
      name: addressName,
      contactId: currentContact.contactId,
      groupIds: [],
      chainIds: selectedNetworks,
    });
  };

  return (
    <div className="flex w-full justify-center">
      <Card className="flex w-full max-w-2xl justify-center py-20">
        <div className="flex w-full max-w-lg flex-col items-center justify-center gap-xs">
          <div className="rounded-full bg-action-secondary-hover p-1">
            <WalletIcon className="h-9 w-9 fill-icon-brand" />
          </div>
          <div className="mb-xs mt-xs flex flex-col items-center gap-2xs">
            <p className="text-lg font-semibold text-headings">
              Register Address
            </p>
            <p className="px-5 text-center text-sm text-muted">
              To create a Safe Account, you need to register the address you
              want to use as an owner.
            </p>
          </div>
          <div className="w-full rounded-md border border-primary p-2">
            <p className="mb-3xs text-xs font-medium text-muted">
              Address connected:
            </p>
            <p className="text-sm font-medium text-headings">{walletAddress}</p>
          </div>
          <InputText
            value={addressName}
            onChange={(e) => setAddressName(e.target.value)}
            placeholder="Address Name"
          />
          <NetworkMultiSelect
            values={selectedNetworks}
            onValueChange={setSelectedNetworks}
            disabled={allNetworksAllowed}
          />
          <div className="flex items-center justify-start space-x-2 rounded-md bg-white">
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
          </div>
          <Button
            size="sm"
            LeftIcon={<CheckIcon className="h-4 w-4" />}
            className="mt-sm w-full"
            onClick={onSubmit}
            disabled={
              !walletAddress ||
              !addressName ||
              loading ||
              !selectedNetworks.length
            }
            loading={loading}
          >
            Register Address
          </Button>
        </div>
      </Card>
    </div>
  );
};

// #region SafeNewAccountView {{{
//

export const SafeNewAccountView = () => {
  const { wallets: orgWallets } = useOrganizationWallets();
  const { orgId } = useOrganization();
  const { invalidateSafes } = useInvalidateQueries();
  const { createSafeAccount, loading } = useCreateSafe();
  const [openReview, setOpenReview] = useState(false);
  const navigate = useNavigateOrg();

  const { openConnectModal } = useConnectModal();
  const {
    address: walletAddress,
    isConnected,
    chainId: connectedChainId,
  } = useAccount();

  //
  // #region SafeNewAccountView: Form Handlers {{{
  //
  const [chainId, setChainId] = useState<ChainId | undefined>();

  const [safeName, setSafeName] = useState("");
  const [importAddress, setImportAddress] = useState("");

  useEffect(() => {
    if (connectedChainId) {
      setChainId(ChainId.ofIntOrThrow(BigInt(connectedChainId)));
    }
  }, [connectedChainId]);

  const connectedWalletInformation = useMemo((): InternalWallet | undefined => {
    if (!walletAddress) {
      return undefined;
    }

    const walletInfo = orgWallets?.find(
      (address) => address.address === walletAddress,
    );

    if (!walletInfo) {
      return undefined;
    }

    return walletInfo as InternalWallet;
  }, [walletAddress, orgWallets]);

  const [owners, setOwners] = useState<(MinimalInternalWallet | undefined)[]>(
    [],
  );
  const [threshold, setThreshold] = useState("1");
  const [createMode, setCreateMode] = useState<"create" | "import">("create");

  useEffect(() => {
    if (connectedWalletInformation) {
      setOwners([connectedWalletInformation as InternalWallet]);
    }
  }, [connectedWalletInformation]);

  const onAddOwner = useCallback(() => {
    setOwners((prev) => [...prev, undefined]);
  }, []);

  const onChangeOwner = useCallback(
    (index: number, owner: AddressSelectType | undefined) => {
      if (owner?.__typename !== "InternalWallet") return;
      setOwners((prev) => {
        const newOwners = [...prev];
        newOwners[index] = owner;
        return newOwners;
      });
    },
    [],
  );

  const onRemoveOwner = useCallback((index: number) => {
    setOwners((prev) => {
      const newOwners = [...prev];
      newOwners.splice(index, 1);
      return newOwners;
    });
  }, []);

  const createSafeInDb = useCallback(
    async ({
      address,
      chainId,
      safeName,
      organizationId,
      mode,
    }: {
      address: Address;
      chainId;
      safeName;
      organizationId;
      mode: "create" | "import";
    }) => {
      const res = await createSafeAccount({
        variables: {
          input: {
            address,
            chainId,
            name: safeName,
            organizationId,
          },
        },
      });

      // now that we've created a new safe, we have to refetch one
      invalidateSafes();
      toast.success(`Safe Account ${mode}d successfully!`);
      navigate(`/account/${res.data?.importSafe.safeId}`);
      setOpenReview(false);
    },
    [createSafeAccount, invalidateSafes, navigate],
  );

  const onCreateSafeAccount = useCallback(async () => {
    try {
      const organizationId = orgId; // cache org id in case it somehow changes while one of the promise is running
      if (!organizationId)
        throw new Error("No organization ID, this is likely a bug.");
      if (!isConnected || !chainId) throw new Error("Wallet not connected");

      const ownerAddresses: Address[] = [];
      for (const owner of owners) {
        if (owner) ownerAddresses.push(Address.ofStringOrThrow(owner.address));
      }

      if (ownerAddresses.length === 0)
        throw new Error("Cannot create safe without owner");

      if (!chainId) throw new Error("Chain ID not set");

      if (!SUPPORTED_NETWORKS.some((network) => network.chainId === chainId)) {
        toast.error("Unsupported network");
        throw new Error("Unsupported network");
      }

      // sign and submit an on chain transaction to create a new safe
      const safeAddress = await deployNewSafe(
        ownerAddresses,
        Number(threshold),
        chainId,
      );

      await createSafeInDb({
        address: safeAddress,
        chainId,
        safeName,
        organizationId,
        mode: "create",
      });

      // save the safe in the database
    } catch (error) {
      console.error(error);
      toast.error("Failed to create Safe Account");
    }
  }, [
    orgId,
    createSafeInDb,
    isConnected,
    threshold,
    safeName,
    owners,
    chainId,
  ]);

  const walletStatus = useMemo(():
    | "no-connected"
    | "no-registered"
    | "registered" => {
    if (!isConnected) {
      return "no-connected";
    }

    if (!connectedWalletInformation) {
      return "no-registered";
    }

    return "registered";
  }, [isConnected, connectedWalletInformation]);

  const networkInfo = useMemo(() => {
    if (!chainId) return undefined;
    return getNetworkByChainId(chainId);
  }, [chainId]);
  //
  // #endregion SafeNewAccountView: Form Handlers }}}
  // #region Render UI {{{
  //

  return (
    <PageWrapper
      title="New Safe Account"
      className="flex flex-col gap-4"
      actions={[
        isConnected && (
          <Button
            size="sm"
            onClick={async () => {
              if (createMode === "import") {
                const address = Address.ofString(importAddress);
                if (!address) {
                  toast.error("Please enter a valid address");
                  return;
                }
                if (!safeName) {
                  toast.error("Please enter a safe name");
                  return;
                }
                try {
                  await createSafeInDb({
                    address,
                    chainId,
                    safeName,
                    organizationId: orgId,
                    mode: "import",
                  });
                } catch (e) {
                  toast.error("Failed to import Safe Account");
                }
                return;
              }
              setOpenReview(true);
            }}
            disabled={
              walletStatus !== "registered" ||
              owners.some((o) => !o) ||
              loading ||
              !safeName
            }
          >
            {createMode === "import" ? "Import" : "Review"}
          </Button>
        ),
      ]}
    >
      {(() => {
        switch (walletStatus) {
          case "no-connected":
            return (
              <Card className="flex flex-col items-center justify-center gap-xs py-20">
                <WalletIcon className="h-9 w-9 fill-icon-brand" />
                <div className="mt-xs flex flex-col items-center gap-2xs">
                  <p className="text-xl font-semibold text-headings">
                    Connect Wallet
                  </p>
                  <p className="text-sm text-muted">
                    To create a Safe Account, you need to connect a wallet
                    first.
                  </p>
                </div>
                <Button
                  variant="outlined"
                  size="sm"
                  RightIcon={<WalletIcon className="h-4 w-4" />}
                  className="mt-sm"
                  onClick={openConnectModal}
                >
                  Connect Wallet
                </Button>
              </Card>
            );
          case "no-registered":
            return <RegisterAddressCard />;
          case "registered":
            return (
              <>
                <Card>
                  <p className="mb-sm text-lg font-semibold text-headings">
                    Safe Details
                  </p>

                  <div className="flex w-full items-center space-x-3">
                    <Input
                      value={safeName}
                      onChange={(e) => setSafeName(e.target.value)}
                      placeholder="Safe Name"
                      className="!w-full"
                      maxLength={MAX_NAME_LENGTH}
                    />
                    {createMode === "import" && (
                      <Input
                        placeholder="Safe Address"
                        value={importAddress}
                        onChange={(e) => setImportAddress(e.target.value)}
                        className="!w-full"
                        errorMessage={
                          // length of an address is 42
                          importAddress.length === 42 &&
                          !Address.ofString(importAddress)
                            ? "Please enter a valid address"
                            : undefined
                        }
                      />
                    )}

                    <NetworkSelect
                      value={chainId}
                      onValueChange={setChainId}
                      disabled
                    />
                    <div>
                      <Select
                        value={createMode}
                        onValueChange={(v) => {
                          setCreateMode(v as "create" | "import");
                        }}
                      >
                        <SelectTrigger disabled={loading}>
                          <SelectValue placeholder="Select Mode" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {["create", "import"].map((value) => (
                              <SelectItem value={value} key={value}>
                                <div className="flex items-center gap-1">
                                  {value === "create" ? (
                                    <p className="text-sm">Create</p>
                                  ) : (
                                    <p className="text-sm">Import</p>
                                  )}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>
                {createMode === "create" && (
                  <Card>
                    <div className="mb-sm flex items-center gap-xs">
                      <p className="text-lg font-semibold text-headings">
                        Owners
                      </p>
                      <p className="text-sm text-muted">
                        Set the owner wallets of your Safe Account and how many
                        need to confirm to execute a valid transaction.
                      </p>
                    </div>
                    <div className="flex w-full flex-col gap-sm">
                      {owners.map((owner, i) => {
                        const isDisabled = owner?.address === walletAddress;
                        const ownersToExclude = owners
                          .map((o) => o?.walletId ?? "")
                          .filter((o) => o !== owner?.walletId);

                        return (
                          <div
                            className="flex items-center"
                            key={owner?.walletId ?? i}
                          >
                            <div className="w-11/12">
                              <AddressSelect
                                value={owner}
                                showLabel={false}
                                disabled={isDisabled}
                                placeholder="Select an owner"
                                filter={{
                                  internal: true,
                                  external: false,
                                  safes: false,
                                  groups: false,
                                }}
                                onChange={(owner) => onChangeOwner(i, owner)}
                                // Exclude the current owners from the list of owners
                                valuesToExclude={ownersToExclude}
                              />
                            </div>
                            <div className="flex w-1/12 justify-center">
                              <button disabled={isDisabled}>
                                <TrashIcon
                                  className={twMerge(
                                    "h-5 w-5 text-icon-error",
                                    isDisabled &&
                                      "text-action-tertiary-disabled",
                                  )}
                                  onClick={() => onRemoveOwner(i)}
                                />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      LeftIcon={
                        <PlusIcon className="size-4 fill-icon-primary" />
                      }
                      variant="outlined"
                      size="xs"
                      className="mt-sm"
                      onClick={onAddOwner}
                    >
                      Add Owner
                    </Button>
                    <Divider className="mt-sm" />

                    <div className="flex items-center justify-between space-x-1 py-xs">
                      <div className="flex  items-center  space-x-1">
                        <span className="text-sm font-semibold text-headings">
                          Approval Threshold
                        </span>
                        <QuestionMarkCircleIcon className="size-4 text-information" />
                      </div>
                      <div className="flex w-max items-center gap-sm text-nowrap">
                        <SelectInput
                          options={Array.from(
                            { length: owners.length },
                            (_, i) => ({
                              label: String(i + 1),
                              value: String(i + 1),
                            }),
                          )}
                          value={threshold}
                          onChange={setThreshold}
                          className="w- !py-1 px-2"
                        />
                        <span className="w-max flex-nowrap gap-sm text-sm text-body">
                          Out of{" "}
                          <span className="font-semibold">{owners.length}</span>{" "}
                          owners
                        </span>
                      </div>
                    </div>
                  </Card>
                )}

                <ReviewTransactionModal
                  title="Review Safe Account"
                  isOpen={openReview}
                  onClose={() => setOpenReview(false)}
                  isLoading={loading}
                  onSubmit={onCreateSafeAccount}
                  ReviewStep={
                    <ReviewTransactionCard
                      values={[
                        {
                          key: "Safe Name",
                          value: safeName,
                        },
                        {
                          key: "Network",
                          value: (
                            <div className="flex gap-xs">
                              <img
                                className="size-5"
                                src={networkInfo?.logoUrl}
                                alt={networkInfo?.name}
                              />
                              {networkInfo?.name}
                            </div>
                          ),
                        },
                        {
                          key: "Owners",
                          value: (
                            <div className="flex flex-col gap-2xs">
                              {owners.map((owner) => {
                                if (!owner) {
                                  return null;
                                }

                                return (
                                  <div
                                    className="flex items-center justify-end gap-2"
                                    key={owner.walletId}
                                  >
                                    <UserAddressIdentifier
                                      address={owner.address}
                                      name={owner.name}
                                      userName={`${owner.contact.firstName} ${owner.contact.lastName}`}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                        {
                          key: "Approval Threshold",
                          value: `${threshold} out of ${owners.length} owners`,
                        },
                      ]}
                    />
                  }
                />
              </>
            );
        }
      })()}
    </PageWrapper>
  );
};
