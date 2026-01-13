import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Skeleton } from "../../components/ui/Skeleton";
import { ChainAvatar } from "../../ui/components/ChainAvatar";
import { truncate } from "../../utils";
import { useUserSafeRoles } from "../../utils/hooks/useUserSafeRole";
import { useOrganizationSafesWithDelegates } from "../hooks/useOrganizationSafesWithDelegates";
import { SafeCompact } from "../hooks/useSafeCompact";
import { SafeWithDelegates } from "../hooks/useSafeWithDelegates";
import { SafeBalanceSummary } from "./SafeBalanceSummary";
import { SafeOwnersAvatarGroup } from "./SafeOwnersAvatarGroup";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAccount } from "wagmi";

//
// #region SafeOption {{{
//

type SafeWritableToNetwork = SafeCompact & { isWriteableNetwork: boolean };

type WalletStatusType = "not-connected" | "owner" | "delegate" | "neither";
export const SafeOption = ({
  safe,
}: Readonly<{ safe: SafeWritableToNetwork }>) => {
  return (
    <div className="w-full rounded-md border bg-white p-2">
      <_SafeOption safe={safe} />
    </div>
  );
};

const _SafeOption = ({ safe }: Readonly<{ safe: SafeWritableToNetwork }>) => {
  const chainId = useMemo(
    () => ChainId.ofIntOrThrow(BigInt(Number(safe.chainId))),
    [safe.chainId],
  );

  const networkInfo = useMemo(() => {
    if (!chainId) return undefined;
    return getNetworkByChainId(chainId);
  }, [chainId]);

  const { data: userSafeRoles } = useUserSafeRoles(safe.safeId);

  return (
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex-1 border-r border-secondary px-2">
        <p className="mb-1 text-sm font-medium text-headings">
          {safe.name}
          {userSafeRoles?.includes("owner") && (
            <span className="ml-1 text-xs font-medium text-success">
              (Owner){" "}
            </span>
          )}
          {userSafeRoles?.includes("delegate") && (
            <span className="text-yellow ml-1 text-xs font-medium text-highlight">
              (Delegate)
            </span>
          )}
        </p>
        <p className="text-sm text-muted">{truncate(safe.safeAddress)}</p>
      </div>
      <div className="flex-1 border-r border-secondary px-2">
        <p className="mb-1 text-sm font-medium text-headings">Owner </p>
        <SafeOwnersAvatarGroup safeId={safe.safeId} />
      </div>
      <div className="flex-1 border-r border-secondary px-2">
        <p className="mb-1 text-sm font-medium text-headings">Network</p>
        <div className="flex items-center gap-2">
          <ChainAvatar size="xs" chainId={chainId} />
          <p className="text-xs leading-4 text-body">{networkInfo?.name}</p>
        </div>
      </div>
      <div className="flex-1 px-2">
        <SafeBalanceSummary safeId={safe.safeId} />
      </div>
    </div>
  );
};

//
// #endregion SafeOption }}}
// #region SelectSafeInput {{{
//

export const SelectSafeInput = ({
  onChange,
  defaultValue,
  value, // safeId
  isLoading,
  viewOnly,
}: Readonly<{
  value?: string;
  onChange?: (safe?: SafeCompact) => void;
  defaultValue?: string;
  className?: string;
  isLoading?: boolean;
  viewOnly?: boolean;
}>) => {
  const { safes, loading: isLoadingSafes } =
    useOrganizationSafesWithDelegates();
  const { address: walletAddress } = useAccount();
  const updatedDefaultRef = useRef(false);

  const getWalletStatus = useCallback(
    (safe: SafeWithDelegates): WalletStatusType => {
      if (!walletAddress) return "not-connected";

      if (safe.ownerAddresses.includes(walletAddress)) return "owner";
      if (safe.delegateAddresses.includes(walletAddress)) return "delegate";

      return "neither";
    },
    [walletAddress],
  );

  const options = useMemo(() => {
    return (
      safes?.map((safe) => {
        const walletStatus = getWalletStatus(safe);
        return {
          safe,
          disabled:
            walletStatus === "not-connected" ||
            walletStatus === "neither" ||
            !safe.isWriteableNetwork,
        };
      }) ?? []
    ).sort((a, b) => {
      // put enabled safes first
      if (a.disabled && !b.disabled) return 1;
      if (!a.disabled && b.disabled) return -1;
      return 0;
    });
  }, [safes, getWalletStatus]);

  const handleChange = useCallback(
    (value?: string) => {
      if (!onChange) return;

      onChange(safes?.find((s) => s.safeId === value));
    },
    [safes, onChange],
  );

  useEffect(() => {
    if (defaultValue && !updatedDefaultRef.current) {
      updatedDefaultRef.current = true;
      handleChange(defaultValue);
    }
  }, [defaultValue, handleChange]);

  return (
    <Select
      value={value} // safeId
      key={value ?? new Date().getTime()}
      onValueChange={handleChange}
      disabled={
        !walletAddress ||
        !options.length ||
        isLoading ||
        isLoadingSafes ||
        viewOnly
      }
    >
      <SelectTrigger className="h-max min-h-10 py-3 text-left [&_span]:w-full">
        {isLoadingSafes || isLoading ? (
          <Skeleton className="h-8 w-full" />
        ) : (
          <SelectValue
            className="w-full"
            placeholder={
              !walletAddress
                ? "Connect wallet to select Safe"
                : !options.length
                  ? "No safes exist yet"
                  : "Select Safe"
            }
          />
        )}
      </SelectTrigger>
      <SelectContent className="rounded-lg">
        {options.map(({ safe, disabled }) => (
          <SelectItem
            key={safe.safeId}
            value={safe.safeId}
            disabled={disabled}
            className="mb-1 w-full rounded-md border py-3 pl-2 [&_span:first-child]:left-auto [&_span:first-child]:right-2 [&_span:last-child]:w-full"
          >
            <_SafeOption safe={safe} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

//
// #endregion SelectSafeInput }}}
//
