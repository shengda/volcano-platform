import { SafeWithBalanceAndPolicies } from "../../safes/types";
import { useUserSafeRoles } from "../../utils/hooks/useUserSafeRole";
import { ZERO_EX_TOKENS_BY_CHAIN } from "@fountain/protocol-sdk/src/assets";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import BN from "bignumber.js";
import { useMemo } from "react";
import { useAccount } from "wagmi";

type ReturnType = {
  inputTokenFilter: (token: TokenBasicInfo) => boolean;
  outputTokenFilter: (token: TokenBasicInfo) => boolean;
  canDelegateSwap?: boolean;
  loading?: boolean;
};

export const useTokenFilters = ({
  safe,
  selectedInputToken,
  selectedOutputToken,
  hideTokensWithoutBalance,
  isTemplate,
}: {
  safe: SafeWithBalanceAndPolicies | undefined;
  selectedInputToken: TokenBasicInfo | undefined;
  selectedOutputToken: TokenBasicInfo | undefined;
  hideTokensWithoutBalance?: boolean;
  isTemplate?: boolean;
}): ReturnType => {
  const { data: userSafeRoles, loading } = useUserSafeRoles(safe?.safeId);
  const { address: walletAddress } = useAccount();

  const tokensWithBalance = useMemo(() => {
    if (safe === undefined) {
      return new Set<Address>();
    }

    return new Set(
      safe.balances
        .filter((b) => {
          try {
            // need this for the cases where its like 1.5e+21
            return new BN(b.assetBalance).gt(0);
          } catch (e) {
            return false;
          }
        })
        .map((b) => Address.ofStringOrThrow(b.asset.contractAddress)),
    );
  }, [safe]);

  const { commonInputTokenFilter, commonOutputTokenFilter } = useMemo(() => {
    if (safe === undefined || loading) {
      return {
        commonInputTokenFilter: () => false,
        commonOutputTokenFilter: () => false,
      };
    }

    const allowedTokens = ZERO_EX_TOKENS_BY_CHAIN.get(
      ChainId.ofStringOrThrow(safe.chainId),
    );

    return {
      commonInputTokenFilter: (token: TokenBasicInfo) => {
        if (token.address === selectedOutputToken?.address) {
          return false;
        }

        if (
          hideTokensWithoutBalance &&
          !tokensWithBalance.has(Address.ofStringOrThrow(token.address))
        ) {
          return false;
        }

        return allowedTokens?.includes(token.symbol) ?? true;
      },
      commonOutputTokenFilter: (token: TokenBasicInfo) => {
        if (token.address === selectedInputToken?.address) {
          return false;
        }

        return allowedTokens?.includes(token.symbol) ?? true;
      },
    };
  }, [
    safe,
    loading,
    hideTokensWithoutBalance,
    tokensWithBalance,
    selectedInputToken?.address,
    selectedOutputToken?.address,
  ]);

  const [
    allowedDelegateInputTokens,
    allowedDelegateOutputTokens,
    allowedDelegateSwapPairs,
    canDelegateSwap,
  ] = useMemo(() => {
    if (safe === undefined || walletAddress === undefined) {
      return [
        new Set<Address>(),
        new Set<Address>(),
        new Set<string>(),
        undefined,
      ];
    }

    const swapPolicies = safe.policy
      .filter((p) =>
        p.delegates.includes(Address.ofStringOrThrow(walletAddress)),
      )
      .flatMap((p) => p.swapPolicies);

    const allowedDelegateInputTokens = new Set(
      swapPolicies.flatMap((p) => p.inputToken),
    );

    const allowedDelegateOutputTokens = new Set(
      swapPolicies.flatMap((p) => p.swapLimits.map((l) => l.outputToken)),
    );

    const allowedDelegateSwapPairs = new Set(
      swapPolicies.flatMap((p) =>
        p.swapLimits.flatMap((l) => makePairKey(p.inputToken, l.outputToken)),
      ),
    );

    return [
      allowedDelegateInputTokens,
      allowedDelegateOutputTokens,
      allowedDelegateSwapPairs,
      allowedDelegateSwapPairs.size > 0,
    ];
  }, [safe, walletAddress]);

  if (isTemplate) {
    return {
      inputTokenFilter: (token) =>
        token.address !== selectedOutputToken?.address,
      outputTokenFilter: (token) =>
        token.address !== selectedInputToken?.address,
      loading,
    };
  }
  if (safe === undefined || walletAddress === undefined || loading) {
    return {
      inputTokenFilter: () => false,
      outputTokenFilter: () => false,
      loading,
    };
  } else if (userSafeRoles?.includes("owner")) {
    return {
      inputTokenFilter: commonInputTokenFilter,
      outputTokenFilter: commonOutputTokenFilter,
    };
  } else {
    return {
      inputTokenFilter: (token: TokenBasicInfo) => {
        // If there is a selected output token,
        // only allow tokens that can be swapped with it
        if (selectedOutputToken !== undefined) {
          return (
            commonInputTokenFilter(token) &&
            allowedDelegateSwapPairs.has(
              makePairKey(
                Address.ofStringOrThrow(token.address),
                Address.ofStringOrThrow(selectedOutputToken.address),
              ),
            )
          );
        }

        return (
          allowedDelegateInputTokens.has(
            Address.ofStringOrThrow(token.address),
          ) && commonInputTokenFilter(token)
        );
      },
      outputTokenFilter: (token: TokenBasicInfo) => {
        // If there is a selected input token,
        // only allow tokens that can be swapped with it
        if (selectedInputToken !== undefined) {
          return (
            commonOutputTokenFilter(token) &&
            allowedDelegateSwapPairs.has(
              makePairKey(
                Address.ofStringOrThrow(selectedInputToken.address),
                Address.ofStringOrThrow(token.address),
              ),
            )
          );
        }

        return (
          allowedDelegateOutputTokens.has(
            Address.ofStringOrThrow(token.address),
          ) && commonOutputTokenFilter(token)
        );
      },
      canDelegateSwap,
    };
  }
};

const makePairKey = (input: Address | string, output: Address | string) =>
  `${input}-${output}`;
