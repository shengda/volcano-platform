import { TokenWithBalance } from "../components/TokensSelect";
import { OrganizationSafeWithBalances } from "../safes/hooks/useOrganizationSafesWithBalances";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import BN from "bignumber.js";
import { useMemo } from "react";

export const useGetTokensAndMaxAmountForSafe = ({
  safe,
  token,
}: {
  safe: OrganizationSafeWithBalances | undefined;
  token?: TokenBasicInfo;
}) => {
  const tokensWithBalance = useMemo((): TokenWithBalance[] | undefined => {
    if (!safe) return undefined;
    return safe?.balances.map((b) => {
      let balanceBN;
      try {
        balanceBN = BigInt(new BN(b.assetBalance).toString());
      } catch (e) {
        balanceBN = 0n;
      }
      return {
        balanceBN,
        address: b.asset.contractAddress,
        decimals: b.asset.decimals,
        name: b.asset.name,
        symbol: b.asset.symbol,
        priceUSD: b.asset.priceQuote?.price
          ? b.asset.priceQuote.price
          : undefined,
      };
    });
  }, [safe]);

  const maxAmount = useMemo(() => {
    if (!tokensWithBalance || !token) return undefined;
    const tokenWithBalance = tokensWithBalance.find(
      (t) => t.address === token.address,
    );
    return tokenWithBalance?.balanceBN ?? 0n;
  }, [token, tokensWithBalance]);

  return { tokensWithBalance, maxAmount };
};
