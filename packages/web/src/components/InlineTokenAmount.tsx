import { useTokenByAddress } from "../hooks/web3/useTokenByAddress";
import { formatTokenUnits, getAssetInformation } from "../utils/assets";
import React, { useMemo } from "react";

type Props = {
  tokenAddress: `0x${string}`;
  amount: bigint;
  chainId: number;
  formatWithDecimals?: number;
  className?: string;
};

export const InlineTokenAmount: React.FC<Props> = ({
  chainId,
  className,
  tokenAddress,
  formatWithDecimals,
  amount,
}) => {
  const staticToken = useMemo(
    () => getAssetInformation(chainId, tokenAddress),
    [chainId, tokenAddress],
  );
  const { token } = useTokenByAddress(
    staticToken.symbol !== "Unknown"
      ? undefined
      : { address: tokenAddress, chainId },
  );
  const tokenDetails = useMemo(
    () => (staticToken.symbol === "Unknown" ? token : staticToken),
    [staticToken, token],
  );
  const displayAmount = tokenDetails
    ? formatTokenUnits(
        amount,
        formatWithDecimals ?? tokenDetails?.decimals,
      ).toString()
    : undefined;
  return (
    <span className={className}>
      {displayAmount} {tokenDetails?.symbol}
    </span>
  );
};
