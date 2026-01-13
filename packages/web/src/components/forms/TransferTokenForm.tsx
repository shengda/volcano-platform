import { useGetTokensAndMaxAmountForSafe } from "../../hooks/useGetTokensAndMaxAmountForSafe";
import { SafeWithBalanceAndPolicies } from "../../safes/types";
import { Alert } from "../../ui";
import { AlertVariants } from "../../ui/components/Alert.types";
import { AddressType, getAddressFromAddressType } from "../../utils/addresses";
import { noop } from "../../utils/hooks/helper";
import { useUserSafeRoles } from "../../utils/hooks/useUserSafeRole";
import { AdvancedAddressSelect } from "../AdvancedAddressSelect";
import { TokenAmountInput } from "../TokenAmountInput";
import { TokensSelect } from "../TokensSelect";
import { Spinner } from "../ui/Spinner";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { ALLOW_ALL_ADDRESS } from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useCallback, useMemo } from "react";
import { useAccount } from "wagmi";

export type TransferTokenFormBaseProps = {
  amount?: bigint;
  recipient?: AddressType;
  chainId: ChainId | undefined;
  token?: TokenBasicInfo;
  disabled?: boolean;
  isAutomation?: boolean;
  onChangeAmount: (amount: bigint) => void;
  onChangeRecipient: (recipient?: AddressType) => void;
  onChangeToken: (token?: TokenBasicInfo) => void;
};

export type TransferTokenFormProps = TransferTokenFormBaseProps &
  (
    | {
        isTemplate: true;
        safe?: undefined;
      }
    | {
        isTemplate?: false;
        safe: SafeWithBalanceAndPolicies | undefined;
      }
  );

const ALL_ALLOWED = Symbol("ALL_ALLOWED");

export const TransferTokenForm: React.FC<TransferTokenFormProps> = ({
  safe,
  chainId,
  token,
  amount,
  recipient,
  isAutomation,
  disabled,
  onChangeAmount,
  onChangeRecipient,
  onChangeToken,
  isTemplate,
}) => {
  const { address: walletAddress } = useAccount();

  const { data: userSafeRoles, loading } = useUserSafeRoles(safe?.safeId);

  const isOwner = userSafeRoles?.includes("owner") ?? false;

  const { tokensWithBalance, maxAmount } = useGetTokensAndMaxAmountForSafe({
    safe,
    token,
  });

  const handleRecipientChange = useCallback(
    (recipient?: AddressType) => {
      onChangeRecipient(recipient);

      // Clicking on recipient selector will
      // set recipient to undefined, so we need to reset
      // token and amount as well. This will simplify
      // delegate policy validation.
      if (!recipient && !isOwner) {
        onChangeAmount(0n);
        onChangeToken(undefined);
      }
    },
    [isOwner, onChangeAmount, onChangeRecipient, onChangeToken],
  );

  const whitelistedAddresses = useMemo(() => {
    if (isOwner || isTemplate) return ALL_ALLOWED;
    if (!safe || !walletAddress) return new Set<Address>();

    const whitelist = safe.policy
      .filter((p) =>
        p.delegates.includes(Address.ofStringOrThrow(walletAddress)),
      )
      .flatMap((p) => p.transferControls.flatMap((tc) => tc.destinations));

    const whitelisterAddressesSet = new Set(whitelist);
    if (whitelisterAddressesSet.has(ALLOW_ALL_ADDRESS)) return ALL_ALLOWED;

    return whitelisterAddressesSet;
  }, [safe, isOwner, walletAddress, isTemplate]);

  const filterAddresses = useCallback(
    (address: AddressType) => {
      const extractedAddress = getAddressFromAddressType(address);

      if (extractedAddress === safe?.safeAddress) return false;
      if (whitelistedAddresses === ALL_ALLOWED) return true;

      return whitelistedAddresses.has(
        Address.ofStringOrThrow(requireNotNullish(extractedAddress)),
      );
    },
    [safe?.safeAddress, whitelistedAddresses],
  );

  const allowedAssets = useMemo(() => {
    if (isOwner || isTemplate) return ALL_ALLOWED;
    if (!safe || !walletAddress || !recipient) return new Set<string>();

    const extractedAddress = requireNotNullish(
      getAddressFromAddressType(recipient),
    );
    return new Set(
      safe.policy
        .filter((p) =>
          p.delegates.includes(Address.ofStringOrThrow(walletAddress)),
        )
        .flatMap((p) =>
          p.transferControls
            .filter(
              (tc) =>
                whitelistedAddresses === ALL_ALLOWED ||
                tc.destinations.includes(
                  Address.ofStringOrThrow(extractedAddress),
                ),
            )
            .map((tc) => tc.tokenAddress),
        ),
    );
  }, [
    safe,
    isOwner,
    walletAddress,
    whitelistedAddresses,
    recipient,
    isTemplate,
  ]);

  const filterTokens = useCallback(
    (token: TokenBasicInfo) => {
      // If not automation, filter out tokens with 0 balance
      const allowBalance = !isAutomation
        ? !!tokensWithBalance?.find((t) => t.address === token.address)
            ?.balanceBN
        : true;

      if (allowedAssets === ALL_ALLOWED) return allowBalance;
      return allowedAssets.has(token.address) && allowBalance;
    },
    [allowedAssets, isAutomation, tokensWithBalance],
  );

  const isDelegateTransferDisabled =
    !isOwner &&
    !isTemplate &&
    whitelistedAddresses !== ALL_ALLOWED &&
    !whitelistedAddresses.size;

  if (!disabled && loading) {
    return (
      <Wrapper>
        <div className="flex w-full justify-center">
          <Spinner />
        </div>
      </Wrapper>
    );
  }

  if (!disabled && isDelegateTransferDisabled) {
    return (
      <Wrapper>
        <Alert
          variant={AlertVariants.WARNING}
          onCtaClick={noop}
          onDismiss={noop}
          title="You are not allowed to transfer any assets"
        />
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <AdvancedAddressSelect
        placeholder="Recipient Address"
        multiple={false}
        onChange={handleRecipientChange}
        value={recipient}
        filter={filterAddresses}
        disabled={disabled}
      />
      <TokensSelect
        value={token}
        tokensWithBalance={tokensWithBalance}
        chainId={chainId}
        multiple={false}
        filter={filterTokens}
        onChange={onChangeToken}
        disabled={disabled || (!recipient && !isOwner && !isTemplate)}
      />
      <TokenAmountInput
        token={token}
        onChange={(e) => onChangeAmount(BigInt(e))}
        valueBox={{ value: amount?.toString(), unit: "absolute" }}
        maxValue={isAutomation ? undefined : maxAmount?.toString()}
        suffix={isAutomation ? <></> : undefined}
        disabled={disabled || (!token && !isOwner)}
      />
    </Wrapper>
  );
};

const Wrapper = ({ children }) => <div className="grid gap-2">{children}</div>;
