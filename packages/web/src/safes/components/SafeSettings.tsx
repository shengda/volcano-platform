import { AdvancedAddressSelect } from "../../components/AdvancedAddressSelect";
import {
  CompactSafeFieldsFragment,
  CreateSafeOwnershipUpdateTransactionInput,
  InternalWallet,
  OwnerTransactionType,
} from "../../gql/generated/graphql";
import { useNavigateOrg } from "../../organization";
import {
  ReviewTransactionCard,
  ReviewTransactionModal,
} from "../../transactions/components/ReviewTransactionModal";
import { useProposeOwnerTransaction } from "../../transactions/hooks/useProposeOwnerTransaction";
import {
  Avatar,
  Button,
  Card,
  MetamaskIcon,
  SelectInput,
  Table,
} from "../../ui";
import { CopyButton } from "../../ui/components/CopyButton";
import { Tooltip } from "../../ui/components/Tooltip";
import { UserAddressIdentifier } from "../../ui/components/UserAddressIdentifier";
import { AddressType } from "../../utils/addresses";
import {
  SafeOwnerDetails,
  useSafeOwnersDetails,
} from "../hooks/useSafeOwnersDetails";
import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import { isNotNullish, isNullish } from "@fountain/common/src/Undefined";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import {
  createSafeOwnershipUpdateTx,
  NO_OP,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  SafeOwnershipUpdateOperation,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { PlusIcon } from "@heroicons/react/16/solid";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { TrashIcon } from "@heroicons/react/24/solid";
import { ColumnDef } from "@tanstack/react-table";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { useAccount } from "wagmi";

//
// #region Owners {{{
//

const useOwnersColumns = (
  onDeleteOwner: (str: Address) => void,
  userSafeRoles: UserSafeRoleType[],
): ColumnDef<SafeOwnerDetails[number] & { isRemoving?: boolean }>[] => {
  const isOwner = userSafeRoles.includes("owner");
  return useMemo(
    () => [
      {
        accessorKey: "name",
        header: () => "Name",
        cell: ({ row }) => (
          <div className="flex items-center gap-xs">
            <Avatar size="sm" />
            <p
              className={twMerge(
                "text-sm text-body",
                row.original.isRemoving && "text-muted line-through",
              )}
            >
              {row.original.name}
            </p>
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "publicAddress",
        header: () => "Public Address",
        cell: ({ row }) => {
          const { isRemoving } = row.original;
          return (
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <span
                  className={twMerge(
                    "text-sm font-medium text-body",
                    isRemoving && "text-muted line-through",
                  )}
                >
                  {row.original.address}
                </span>
                <CopyButton content={row.original.address} />
              </div>
              <span className="text-action-secondary-hover">|</span>
              <div className="flex items-center space-x-2">
                <MetamaskIcon className="h-5 w-5" />
                <span
                  className={twMerge(
                    "text-sm font-medium text-body",
                    isRemoving && "text-muted line-through",
                  )}
                >
                  Metamask
                </span>
              </div>
            </div>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "action",
        header: () => "",
        cell: ({ row }) => {
          const { isRemoving } = row.original;
          return (
            <div className="flex items-center justify-end gap-sm">
              {isRemoving && (
                <p className="text-xs text-muted">
                  This owner is getting deleted
                </p>
              )}
              <div className="flex justify-end">
                {isRemoving ? (
                  <Button
                    variant="outlined"
                    size="xs"
                    onClick={() =>
                      onDeleteOwner(
                        Address.ofStringOrThrow(row.original.address),
                      )
                    }
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    size="xs"
                    className={
                      "border-error !ring-error disabled:!border-error"
                    }
                    onClick={() =>
                      onDeleteOwner(
                        Address.ofStringOrThrow(row.original.address),
                      )
                    }
                    disabled={!isOwner}
                  >
                    Delete Owner
                  </Button>
                )}
              </div>
            </div>
          );
        },
        enableSorting: false,
      },
    ],
    [onDeleteOwner, isOwner],
  );
};

const ReviewOwnersTransaction = ({
  ownersToAdd,
  ownersToRemove,
  safeOwners,
  threshold,
  nonce,
  maxOwners,
}: {
  ownersToAdd: (AddressType | undefined)[];
  ownersToRemove: Address[];
  safeOwners: SafeOwnerDetails;
  threshold: string;
  nonce: number;
  maxOwners: number;
}) => {
  const valuesToUse = useMemo(() => {
    const result: Array<{ key: string; value: ReactNode }> = [];
    if (ownersToAdd.filter((o) => !!o).length > 0) {
      result.push({
        key: "Add Owners",
        value: (
          <div className="flex flex-col gap-xs">
            {ownersToAdd
              .filter((o) => !!o)
              .map((owner) => {
                const own = owner as InternalWallet;
                return (
                  <UserAddressIdentifier
                    key={own.walletId}
                    address={own.address}
                    name={`${own.contact.firstName} ${own.contact.lastName}`}
                  />
                );
              })}
          </div>
        ),
      });
    }

    if (ownersToRemove.length > 0) {
      result.push({
        key: "Remove Owners",
        value: (
          <div className="flex flex-col gap-xs">
            {ownersToRemove.map((owner) => {
              const own = safeOwners.find(
                (o) => o.address === owner.toString(),
              );
              if (!own) return null;
              return (
                <UserAddressIdentifier
                  key={own.id}
                  address={own.address}
                  name={own.name}
                />
              );
            })}
          </div>
        ),
      });
    }

    result.push({
      key: "Threshold",
      value: `${threshold} out of ${maxOwners} owners`,
    });

    result.push({
      key: "Nonce",
      value: `#${nonce}`,
    });

    return result;
  }, [ownersToAdd, ownersToRemove, safeOwners, threshold, nonce, maxOwners]);

  return <ReviewTransactionCard values={valuesToUse} />;
};

const Owners = ({
  safe,
  userSafeRoles,
}: {
  safe: CompactSafeFieldsFragment;
  userSafeRoles: UserSafeRoleType[];
}) => {
  const navigate = useNavigateOrg();
  //
  // #region Owners Interaction {{{
  //

  const [isLoading, setIsLoading] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const { address: walletAddress, chainId: connectedChainId } = useAccount();

  const safeOwners = useSafeOwnersDetails(safe.safeId);
  const [ownersToAdd, setOwnersToAdd] = useState<(AddressType | undefined)[]>(
    [],
  );
  const [ownersToRemove, setOwnersToRemove] = useState<Address[]>([]);
  const [threshold, setThreshold] = useState<string>("");
  const [nonce, setNonce] = useState<number | undefined>(undefined);
  const { proposeOwnerTransaction } = useProposeOwnerTransaction();
  const isOwner = userSafeRoles.includes("owner");

  useEffect(() => {
    setThreshold(String(safe.approvalThreshold));
  }, [safe]);
  const onCreateSafeOwnershipUpdateTransaction = useCallback(async () => {
    try {
      if (!walletAddress)
        throw new Error("You must connect your wallet to create a transaction");

      const ownersToAddMapped = ownersToAdd
        .filter((o) => o !== undefined)
        .map((o) => {
          switch (o?.__typename) {
            case "InternalWallet":
            case "ExternalWallet":
              return Address.ofStringOrThrow(o.address);
            case "Safe":
              return Address.ofStringOrThrow(o.safeAddress);
            default:
              throw new Error("Not implemented");
          }
        });

      const input = {
        safeId: safe.safeId,
        newThreshold: Number(threshold),
        nonce: nonce,
      } as CreateSafeOwnershipUpdateTransactionInput;
      if (ownersToAddMapped.length > 0) {
        input.ownersToAdd = ownersToAddMapped;
      }

      if (ownersToRemove.length > 0) {
        input.ownersToRemove = ownersToRemove;
      }

      const chainId = ChainId.ofIntOrThrow(BigInt(safe.chainId));
      const safeAddress = Address.ofStringOrThrow(safe.safeAddress);

      const operation = operationOfInput(input);
      if (typeof operation === "string") throw new Error(operation);

      const tx = await createSafeOwnershipUpdateTx({
        chainId,
        safeAddress,
        operation,
        options: { nonce },
      });

      if (tx === NO_OP)
        throw new Error(
          "Unprocessable Content: Requested ownership changes would not change the safe threshold or owners.",
        );

      const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
        chainId,
        safeAddress,
      );
      if (safeSdk === NO_SAFE_AT_ADDRESS) {
        throw new Error("No safe found at address");
      }
      const safeTx = await safeSdk.createTransaction({
        transactions: [
          {
            data: tx.safeTx.data.data,
            to: Address.ofStringOrThrow(tx.safeTx.data.to),
            value: tx.safeTx.data.value,
            operation: tx.safeTx.data.operation,
          },
        ],
        options: { nonce: tx.safeTx.data.nonce },
      });

      const safeSig = await safeSdk.signTypedData(safeTx, "v4");

      const v = await proposeOwnerTransaction({
        variables: {
          input: {
            nonce: Number(nonce),
            safeId: safe.safeId,
            signature: safeSig.data,
            signerAddress: Address.ofStringOrThrow(walletAddress),
            txData: {
              data: tx.safeTx.data.data,
              operation: tx.safeTx.data.operation,
              to: Address.ofStringOrThrow(tx.safeTx.data.to),
              value: BigInt(tx.safeTx.data.value),
            },
            txType: OwnerTransactionType.SafeOwnershipUpdateTransaction,
          },
        },
      });

      setReviewOpen(false);
      navigate(`/transaction/${v.data?.proposeOwnerTransaction.transactionId}`);
    } catch (e) {
      const error = e as Error;
      toast.error("Could not create transaction.", {
        description: error?.message ?? "Unknown error, please try again",
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    navigate,
    nonce,
    ownersToAdd,
    ownersToRemove,
    proposeOwnerTransaction,
    safe,
    threshold,
    walletAddress,
  ]);

  const handleAddOwner = useCallback(() => {
    setOwnersToAdd((owners) => [...owners, undefined]);
  }, []);

  const onChangeNewOwner = useCallback((index: number, newVal: AddressType) => {
    setOwnersToAdd((owners) => {
      const newOwners = [...owners];
      newOwners[index] = newVal;
      return newOwners;
    });
  }, []);
  const onRemoveOwner = useCallback(
    (owner: Address) => {
      if (ownersToRemove.includes(owner)) {
        setOwnersToRemove(ownersToRemove.filter((own) => own !== owner));

        return;
      }
      setOwnersToRemove((owners) => [...owners, owner]);
    },
    [ownersToRemove],
  );

  const columns = useOwnersColumns(onRemoveOwner, userSafeRoles);

  const finalOwnersAmount = useMemo(() => {
    const finalOwners =
      safe.ownerAddresses.length +
      ownersToAdd.filter((o) => !!o).length -
      ownersToRemove.length;

    return Math.min(finalOwners, safe.ownerAddresses.length + 1);
  }, [ownersToAdd, ownersToRemove, safe.ownerAddresses]);

  //
  // #endregion Owners Interaction }}}
  // #region Owners Validation {{{
  //

  const disableReviewWrongChainId = Number(safe.chainId) !== connectedChainId;

  const canSubmit = useMemo(() => {
    if (
      ownersToAdd.length === 0 &&
      ownersToRemove.length === 0 &&
      Number(threshold) === safe.approvalThreshold
    ) {
      return false;
    }

    if (threshold === "") {
      return false;
    }

    if (Number(threshold) > finalOwnersAmount) {
      return false;
    }

    if (disableReviewWrongChainId) {
      return false;
    }

    return true;
  }, [
    ownersToAdd,
    ownersToRemove,
    threshold,
    safe.approvalThreshold,
    finalOwnersAmount,
    disableReviewWrongChainId,
  ]);

  //
  // #endregion Owners Validation }}}
  // #region Owners Render {{{
  //

  return (
    <Card>
      <div className="mb-sm flex items-center space-x-3">
        <div className="flex flex-1 items-baseline space-x-3">
          <span className="text-lg font-semibold text-headings">Owners</span>
          <span className="text-sm text-muted">
            List of owners and their wallets attached to the account
          </span>
        </div>
        <Tooltip
          title={
            disableReviewWrongChainId
              ? "Please connect your wallet to the safe's network"
              : undefined
          }
        >
          <Button
            size="xs"
            onClick={() => setReviewOpen(true)}
            disabled={!canSubmit}
          >
            Review
          </Button>
        </Tooltip>
      </div>
      <div className="flex flex-col space-y-2.5">
        <Table
          classes={{
            head: "bg-transparent",
            headerCell: "px-0",
            rowCell: "border-t-0 border-x-0 !pt-1.5 pb-3 px-0",
          }}
          columns={columns}
          data={safeOwners.map((own) => ({
            ...own,
            isRemoving: ownersToRemove.includes(
              Address.ofStringOrThrow(own.address),
            ),
          }))}
        />
        {ownersToAdd.map((owner, i) => (
          <div className="flex w-1/3 items-center gap-2 pb-3xs">
            <AdvancedAddressSelect
              value={owner as AddressType | CompactSafeFieldsFragment}
              multiple={false}
              onChange={(newVal) => onChangeNewOwner(i, newVal as AddressType)}
              /** Exclude the current owners */
              filter={(owner) =>
                !!safeOwners.find(
                  (o) =>
                    o.address !==
                    (owner.__typename === "Safe"
                      ? owner.safeAddress
                      : owner.address),
                )
              }
            />
            <div
              className="cursor-pointer"
              onClick={() => {
                setOwnersToAdd((owners) => {
                  const newOwners = [...owners];
                  newOwners.splice(i, 1);
                  return newOwners;
                });
              }}
            >
              <TrashIcon className="h-5 w-5 text-red-500" />
            </div>
          </div>
        ))}
        <div className="border-b border-secondary pb-4">
          <Button
            onClick={handleAddOwner}
            size="xs"
            variant="outlined"
            LeftIcon={<PlusIcon className="size-4" />}
            disabled={!isOwner}
          >
            Add Owner
          </Button>
        </div>
      </div>
      <div className="flex items-center space-x-1 py-xs">
        <div className="flex flex-1 items-center space-x-1">
          <span className="text-sm font-semibold text-headings">
            Approval Threshold
          </span>
          <QuestionMarkCircleIcon className="size-4 text-information" />
        </div>
        <div className="flex w-max items-center space-x-2">
          <SelectInput
            options={Array.from({ length: finalOwnersAmount }, (_, i) => ({
              label: String(i + 1),
              value: String(i + 1),
            }))}
            value={threshold}
            onChange={setThreshold}
            className="!py-1 px-2"
            disabled={!isOwner}
          />
          <span className="whitespace-nowrap text-sm text-body">
            Out of <span className="font-semibold">{finalOwnersAmount}</span>{" "}
            owners
          </span>
        </div>
      </div>
      <ReviewTransactionModal
        onSubmit={onCreateSafeOwnershipUpdateTransaction}
        isOpen={reviewOpen}
        onClose={() => setReviewOpen(false)}
        nonce={nonce}
        onChangeNonce={setNonce}
        safeId={safe.safeId}
        showNonceStep
        ReviewStep={
          <ReviewOwnersTransaction
            ownersToAdd={ownersToAdd}
            ownersToRemove={ownersToRemove}
            safeOwners={safeOwners}
            threshold={threshold ?? ""}
            nonce={nonce ?? 0}
            maxOwners={finalOwnersAmount}
          />
        }
        isLoading={isLoading}
      />
    </Card>
  );
};

//
// #endregion Owners }}}
// #region Settings {{{
//

export const SafeSettings = ({
  safe,
  userSafeRoles,
}: {
  safe: CompactSafeFieldsFragment;
  userSafeRoles: UserSafeRoleType[];
}) => {
  return (
    <div className="flex flex-1 flex-col space-y-5">
      <Owners safe={safe} userSafeRoles={userSafeRoles} />
      {/* <Delegates /> */}
    </div>
  );
};

//
// #endregion Settings }}}
//

function operationOfInput(
  input: CreateSafeOwnershipUpdateTransactionInput,
): SafeOwnershipUpdateOperation | string {
  if (
    isNotNullish(input.newThreshold) &&
    isNullish(input.ownersToAdd) &&
    isNullish(input.ownersToRemove)
  ) {
    const newThreshold = PositiveInteger.ofNumber(input.newThreshold);
    if (newThreshold === undefined) {
      return "Bad request: `newThreshold` must be a positive number.";
    }

    return { kind: "SetThreshold", newThreshold };
  }

  if (
    isNullish(input.newThreshold) &&
    (isNotNullish(input.ownersToAdd) || isNotNullish(input.ownersToRemove))
  ) {
    if (isNotNullish(input.ownersToAdd) && input.ownersToAdd.length === 0) {
      return "Bad request: If set, `ownersToAdd` must not be empty.";
    }

    if (
      isNotNullish(input.ownersToRemove) &&
      input.ownersToRemove.length === 0
    ) {
      return "Bad request: If set, `ownersToRemove` must not be empty.";
    }

    return {
      kind: "SetOwners",
      addOwners: new Set(input.ownersToAdd ?? []),
      removeOwners: new Set(input.ownersToRemove ?? []),
    };
  }

  if (
    isNotNullish(input.newThreshold) &&
    (isNotNullish(input.ownersToAdd) || isNotNullish(input.ownersToRemove))
  ) {
    if (isNotNullish(input.ownersToAdd) && input.ownersToAdd.length === 0) {
      return "Bad request: If set, `ownersToAdd` must not be empty.";
    }

    if (
      isNotNullish(input.ownersToRemove) &&
      input.ownersToRemove.length === 0
    ) {
      return "Bad request: If set, `ownersToRemove` must not be empty.";
    }

    const newThreshold = PositiveInteger.ofNumber(input.newThreshold);
    if (newThreshold === undefined) {
      return "Bad request: `newThreshold` must be a positive number.";
    }

    return {
      kind: "SetOwnersAndThreshold",
      addOwners: new Set(input.ownersToAdd ?? []),
      removeOwners: new Set(input.ownersToRemove ?? []),
      newThreshold,
    };
  }

  return (
    "Bad Request: " +
    "Either `newThreshold` must be set, " +
    "or one of `ownersToAdd` or `ownersToRemove` must be set."
  );
}
