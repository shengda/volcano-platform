import { Spinner } from "../../components/ui/Spinner";
import { AvatarGroup } from "../../ui";
import { Tooltip } from "../../ui/components/Tooltip";
import { formatNumber } from "../../utils";
import { formatUSDAmount, getAssetInformation } from "../../utils/assets";
import { OrganizationSafeWithBalances } from "../hooks/useOrganizationSafesWithBalances";
import { useSafeWithBalance } from "../hooks/useSafeWithBalance";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import DefiUtils from "defi-utils";
import { useMemo } from "react";

export const SafeBalanceSummary = ({
  safeId,
}: Readonly<{ safeId: string }>) => {
  const { safe, loading } = useSafeWithBalance({
    safeId,
  });

  const balanceSummary = useMemo(
    () => safe?.balances.reduce(getBalanceSummary, new DefiUtils(0)),
    [safe],
  );

  const assets = useMemo(() => {
    if (!safe) return [];
    const assets: { name: string; src: string; type: "asset" }[] = [];

    safe.balances.forEach((balance) => {
      const asset = getAssetInformation(
        safe.chainId,
        balance.asset.contractAddress,
      );

      assets.push({
        name: asset.symbol,
        src: asset.logoURI ?? "",
        type: "asset",
      });
    });

    return assets;
  }, [safe]);

  if (loading) {
    return (
      // apologies for the gross px code but this way when balance loads in it doesn't completely change the width of each row
      <div className="py-[13px]">
        <Spinner />
      </div>
    );
  }
  if (!balanceSummary) {
    console.error("Balance summary is not defined");
  }

  return (
    <Tooltip title={`$ ${formatNumber(balanceSummary?.toString(), 5)}`}>
      <p className="whitespace-nowrap text-sm font-medium text-body">
        ~ {formatUSDAmount(requireNotNullish(balanceSummary).toString())}{" "}
        <span className="text-xs text-muted">USD</span>
      </p>
      <AvatarGroup options={assets} size="xs" maxAvatarsToShow={4} />
    </Tooltip>
  );
};

/**
 * Get the summary of the balance in a safe
 */
const getBalanceSummary = (
  acc: DefiUtils,
  balance: OrganizationSafeWithBalances["balances"][number],
) => {
  const balanceValue = new DefiUtils(balance.assetBalance).toFullDecimals(
    balance.asset.decimals,
  );
  const price = balance?.asset?.priceQuote?.price ?? 0;

  const balanceInUSD = balanceValue.toUSD(price);

  return acc.plus(balanceInUSD);
};
