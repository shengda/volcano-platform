import { AssetSelectInput } from "../../ui/components/AssetSelectInput";
import { useSafeWithBalance } from "../hooks/useSafeWithBalance";
import { SafeWithBalanceAndPolicies } from "../types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useCallback, useMemo } from "react";

export type SafeBalanceAsset = SafeWithBalanceAndPolicies["balances"][number];
export const SafeAssetSelect = ({
  safeId,
  value,
  onChange,
  filter,
  disabled,
}: Readonly<{
  safeId: string | undefined;
  value: SafeBalanceAsset | undefined;
  disabled?: boolean;
  onChange?: (v: SafeBalanceAsset | undefined) => void;
  filter?: (asset: SafeBalanceAsset) => boolean;
}>) => {
  const { safe } = useSafeWithBalance({
    safeId,
  });

  const tokensParsed = useMemo(() => {
    if (!safe) return [];
    const chainId = ChainId.ofIntOrThrow(BigInt(Number(safe.chainId)));

    const filteredTokens = filter
      ? safe.balances.filter(filter)
      : safe.balances;

    return filteredTokens.map((token) => ({
      price: token.asset.priceQuote?.price,
      symbol: token.asset.symbol,
      chainId,
      tokenAddress: Address.ofStringOrThrow(token.asset.contractAddress),
    }));
  }, [filter, safe]);

  const handleChange = useCallback(
    (tokenAddress: string | undefined) => {
      const token = safe?.balances.find(
        (t) => t.asset.contractAddress === tokenAddress,
      );
      onChange?.(token);
    },
    [onChange, safe],
  );
  return (
    <AssetSelectInput
      assets={tokensParsed}
      value={value?.asset.contractAddress}
      onChange={handleChange}
      disabled={!safe || disabled}
    />
  );
};
