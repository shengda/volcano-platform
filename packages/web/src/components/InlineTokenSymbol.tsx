import { useTokenByAddress } from "../hooks/web3/useTokenByAddress";
import { getAssetInformation } from "../utils/assets";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import React, { useMemo } from "react";

type Props = {
  tokenAddress: `0x${string}`;
  chainId: string | ChainId;
  className?: string;
};
export const InlineTokenSymbol: React.FC<Props> = ({
  className,
  tokenAddress,
  chainId,
}) => {
  const knownAssetDetails = useMemo(
    () => getAssetInformation(chainId, tokenAddress),
    [chainId, tokenAddress],
  );

  const { token } = useTokenByAddress(
    knownAssetDetails.symbol !== "Unknown"
      ? undefined
      : {
          address: tokenAddress,
          chainId: +chainId.toString(),
        },
  );

  const tokenDetails = useMemo(
    () => (knownAssetDetails.symbol === "Unknown" ? token : knownAssetDetails),
    [knownAssetDetails, token],
  );

  return <span className={className}>{tokenDetails?.symbol ?? "..."}</span>;
};
