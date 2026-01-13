import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { graphql, useQueryFunc } from "../../gql";
import {
  CompactSafeFieldsFragment,
  SafeState,
} from "../../gql/generated/graphql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useOrganization } from "../../organization";
import {
  AvatarGroup,
  useAlert,
  Modal,
  InputText,
  Button,
  MAX_NAME_LENGTH,
  WalletConnectIcon,
} from "../../ui";
import { CopyButton } from "../../ui/components/CopyButton";
import { Divider } from "../../ui/components/Divider";
import { Tooltip } from "../../ui/components/Tooltip";
import { titleCase, truncate } from "../../utils";
import { WalletConnectModal } from "../../wallet-connect/components/WalletConnectModal";
import { useSafeOwnersDetails } from "../hooks/useSafeOwnersDetails";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { PencilIcon } from "@heroicons/react/24/outline";
import {
  Dispatch,
  FormEvent,
  Fragment,
  ReactNode,
  SetStateAction,
  useCallback,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { useAccount } from "wagmi";

//
// #region useGetSafeHeaderDetails {{{
//

const SafeStateSelect = ({
  safeState,
  disabled,
  onChange,
}: {
  safeState: SafeState;
  disabled?: boolean;
  onChange: (state: SafeState) => Promise<void>;
}) => (
  <Select value={safeState} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger>
      <SelectValue placeholder="State" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {[SafeState.Active, SafeState.Hidden].map((state) => (
          <SelectItem value={state}>{titleCase(state)}</SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
);

const useGetSafeHeaderDetails = ({
  headerData,
  onSafeNameEdit,
  onStateUpdate,
  setWalletConnectModalOpen,
  userSafeRoles,
}: Readonly<{
  headerData: SafeHeaderData;
  onSafeNameEdit: () => void;
  onStateUpdate: (state: SafeState) => Promise<void>;
  setWalletConnectModalOpen: Dispatch<SetStateAction<boolean>>;
  userSafeRoles: UserSafeRoleType[];
}>) => {
  const {
    safeName,
    owners,
    network,
    connectedWrongChain,
    walletAddress,
    safeState,
    safeStateDisabled,
    thresholdOwnersCount,
  } = headerData;

  const details = useMemo(
    () => [
      {
        label: "Safe Name",
        value: (
          <div className="flex items-center space-x-2">
            <span className="text-sm font-normal text-body">{safeName}</span>
            {userSafeRoles.includes("owner") && (
              <button onClick={onSafeNameEdit}>
                <PencilIcon className="size-5 text-headings" />
              </button>
            )}
          </div>
        ),
      },
      {
        label: "Owner",
        value: (
          <AvatarGroup
            options={owners?.map(({ imgURL, name }) => ({
              name,
              src: imgURL,
              type: "user",
            }))}
            size="sm"
            maxAvatarsToShow={4}
            showNames
          />
        ),
      },
      {
        label: "Network",
        value: (
          <div className="flex items-center gap-2">
            <img src={network?.imgURL} alt={network?.name} className="size-4" />
            <span className="text-sm text-body">{network?.name}</span>
          </div>
        ),
      },
      {
        label: "Safe Wallet",
        value: (
          <div className="flex items-center space-x-2">
            <span className="text-sm font-normal text-body">
              {truncate(walletAddress)}
            </span>
            <CopyButton content={walletAddress} />
          </div>
        ),
      },
      {
        label: "WalletConnect",
        value: (
          <Tooltip
            title={
              connectedWrongChain
                ? "Please connect to the same network as this safe."
                : undefined
            }
          >
            <Button
              variant="outlined"
              size="sm"
              disabled={connectedWrongChain}
              LeftIcon={<WalletConnectIcon className="h-4 w-4" />}
              onClick={() => setWalletConnectModalOpen(true)}
            >
              Connect
            </Button>
          </Tooltip>
        ),
      },
      {
        label: "Threshold",
        value: (
          <span className="text-sm font-normal text-body">
            <span className="font-semibold">{thresholdOwnersCount}</span> out of{" "}
            <span className="font-semibold">{owners?.length}</span> owner(s)
          </span>
        ),
      },
      {
        label: "State",
        value: (
          <SafeStateSelect
            safeState={safeState}
            onChange={onStateUpdate}
            disabled={safeStateDisabled}
          />
        ),
      },
    ],
    [
      safeName,
      userSafeRoles,
      onSafeNameEdit,
      owners,
      network?.imgURL,
      network?.name,
      walletAddress,
      connectedWrongChain,
      thresholdOwnersCount,
      safeState,
      onStateUpdate,
      safeStateDisabled,
      setWalletConnectModalOpen,
    ],
  );

  return details;
};

//
// #endregion useGetSafeHeaderDetails }}}
// #region EditSafeNameModal {{{
//

const UPDATE_SAFE = graphql(`
  mutation UpdateSafe($input: UpdateSafeInput!) {
    updateSafe(input: $input)
  }
`);

const EditSafeNameModal = ({
  isOpen,
  onClose,
  safe,
  onSafeNameEdit,
}: Readonly<{
  isOpen?: boolean;
  onClose: () => void;
  safe: CompactSafeFieldsFragment;
  onSafeNameEdit: (newSafeName: string) => void;
}>) => {
  const { invalidateSafes } = useInvalidateQueries();
  const [safeName, setSafeName] = useState(safe.name ?? "");
  const openAlert = useAlert();
  const { orgId } = useOrganization();

  const { queryFunc: updateSafe } = useQueryFunc(UPDATE_SAFE);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (orgId === undefined) {
        openAlert({
          type: "error",
          message: "Illegal state: Cannot update safe name, orgId is missing.",
        });
        return;
      }

      updateSafe({
        input: { name: safeName, safeId: safe.safeId },
      })
        .then(() => {
          openAlert({
            type: "success",
            message: "Safe name updated successfully.",
          });
          invalidateSafes();
          onSafeNameEdit(safeName);
        })
        .catch(() => {
          openAlert({
            type: "error",
            message: "Error updating safe name. Please try again later.",
          });
        })
        .finally(() => {
          onClose();
        });
    },
    [
      orgId,
      updateSafe,
      safeName,
      safe.safeId,
      openAlert,
      invalidateSafes,
      onSafeNameEdit,
      onClose,
    ],
  );

  const onChange = useCallback((e: FormEvent<HTMLInputElement>) => {
    setSafeName(e.currentTarget.value);
  }, []);

  const isButtonDisabled = useMemo(
    () => safeName === safe.name || !safeName,
    [safeName, safe.name],
  );

  return (
    <Modal
      className="w-120 !p-6"
      isOpen={isOpen}
      showCloseButton
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col items-center space-y-8">
          <span className="text-center text-lg font-semibold text-headings">
            Safe Name
          </span>
          <InputText
            value={safeName}
            onChange={onChange}
            placeholder="Enter safe name"
            required
            maxLength={MAX_NAME_LENGTH}
          />
          <div className="flex w-full items-center justify-between">
            <Button
              onClick={onClose}
              size="sm"
              variant="outlined"
              className="!h-9 border-information"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="filled"
              size="sm"
              disabled={isButtonDisabled}
            >
              Save
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

//
// #endregion EditSafeNameModal }}}
// #region SafeHeader {{{
//

export const SafeHeader = ({
  safe,
  classes,
  actions,
  userSafeRoles,
  refetchSafe,
}: Readonly<{
  /** Data to show in header */
  safe: CompactSafeFieldsFragment;
  /** User role for the safe */
  userSafeRoles: UserSafeRoleType[];
  /** Custom classes for styling */
  classes?: {
    /** Root container className */
    root?: string;
    /** Details container className */
    details?: string;
    /** Label container className */
    label?: string;
    /** Actions container className */
    actions?: string;
  };
  /** Actions for the safe header (right aligned) **/
  actions?: ReactNode[];
  /** Refetch the safe */
  refetchSafe: () => Promise<void>;
}>) => {
  //
  // #region Styles {{{
  //
  const rootContainerClasses = useMemo(
    () =>
      twMerge(
        "max-h-21 flex h-full items-center space-x-3 rounded-md bg-white p-5",
        classes?.root,
      ),
    [classes?.root],
  );

  const detailContainerClasses = useMemo(
    () =>
      twMerge(
        "min-w-max flex-1 flex flex-col space-y-1 px-3",
        classes?.details,
      ),
    [classes?.details],
  );

  const labelClasses = useMemo(
    () => twMerge("text-xs font-medium text-muted", classes?.label),
    [classes?.label],
  );
  //
  // #endregion Styles }}}
  // #region Formatted Data {{{
  //

  const { invalidateSafes } = useInvalidateQueries();
  const { queryFunc: updateSafe, isLoading: isSafesUpdating } =
    useQueryFunc(UPDATE_SAFE);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [walletConnectModalOpen, setWalletConnectModalOpen] = useState(false);
  const toggleEditModal = useCallback(
    () => setEditModalOpen((prev) => !prev),
    [],
  );

  const [safeName, setSafeName] = useState(safe.name);
  const { chainId: connectedChainId } = useAccount();
  const connectedWrongChain =
    !connectedChainId ||
    ChainId.ofInt(BigInt(connectedChainId)) !== safe.chainId;

  const networkInfo = useMemo(() => {
    const chainId = ChainId.ofIntOrThrow(BigInt(Number(safe.chainId)));
    if (!chainId) return undefined;
    return getNetworkByChainId(chainId);
  }, [safe]);

  const updateSafeState = async (state: SafeState) => {
    if (safe.state === state) return;
    await updateSafe({
      input: { state, safeId: safe.safeId },
    })
      .then(() => {
        toast.success("Safe state updated successfully.");
        // would love to use `invalidateSafes` but it doesn't seem to work
        invalidateSafes();
        refetchSafe();
      })
      .catch(() => {
        toast.error("Error updating safe name. Please try again later.");
      });
  };

  const ownersData = useSafeOwnersDetails(safe.safeId);
  const headerData = useMemo<SafeHeaderData>(() => {
    return {
      network: {
        imgURL: networkInfo?.logoUrl ?? "",
        name: networkInfo?.name ?? "",
      },
      owners: ownersData.map((own) => ({
        imgURL: "",
        name: own.name.split(" ")[0] ?? "",
      })),
      setWalletConnectModalOpen,
      safeState: safe.state,
      safeStateDisabled: isSafesUpdating,
      safeName: safeName,
      thresholdOwnersCount: safe.approvalThreshold ?? 0,
      walletAddress: safe.safeAddress ?? "",
      connectedWrongChain,
    };
  }, [
    networkInfo?.logoUrl,
    networkInfo?.name,
    ownersData,
    safe.state,
    safe.approvalThreshold,
    safe.safeAddress,
    isSafesUpdating,
    safeName,
    connectedWrongChain,
  ]);

  const data = useGetSafeHeaderDetails({
    headerData,
    onSafeNameEdit: toggleEditModal,
    onStateUpdate: updateSafeState,
    userSafeRoles,
    setWalletConnectModalOpen,
  });

  //
  // #endregion Formatted Data }}}
  // #region UI Rendering {{{
  //

  return (
    <>
      <div className={rootContainerClasses}>
        {data.map(({ label, value }, i) => {
          const isFirstEle = i === 0;
          return (
            <Fragment key={label ?? i}>
              {!isFirstEle && <Divider variant="vertical" />}
              <div className={detailContainerClasses}>
                {!!label && <span className={labelClasses}>{label}</span>}
                {value}
              </div>
            </Fragment>
          );
        })}
        {!!actions?.length && (
          <div className="flex items-center space-x-3">
            {actions?.map((action, i) => <Fragment key={i}>{action}</Fragment>)}
          </div>
        )}
      </div>

      <EditSafeNameModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        safe={safe}
        onSafeNameEdit={(newSafeName) => setSafeName(newSafeName)}
      />
      <WalletConnectModal
        isOpen={walletConnectModalOpen}
        onClose={() => setWalletConnectModalOpen(false)}
        chainId={safe.chainId}
        safeAddress={safe.safeAddress}
        safeId={safe.safeId}
      />
    </>
  );
};

type SafeHeaderData = Readonly<{
  safeName: string;
  owners: ReadonlyArray<{
    name: string;
    imgURL: string;
  }>;
  network: Readonly<{
    name: string;
    imgURL: string;
  }>;
  walletAddress: string;
  thresholdOwnersCount: number;
  safeState: SafeState;
  safeStateDisabled: boolean;
  connectedWrongChain: boolean;
}>;
