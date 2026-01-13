import { useTokenByAddress } from "../hooks/web3/useTokenByAddress";
import { cn } from "../lib/utils";
import { getAssetInformation } from "../utils/assets";
import { Spinner } from "./ui/Spinner";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import React, { useMemo } from "react";

type Props = {
  tokenAddress: `0x${string}`;
  chainId: string | ChainId;
  className?: string;
};
export const InlineToken: React.FC<Props> = ({
  className,
  tokenAddress,
  chainId,
}) => {
  const knownAssetDetails = useMemo(
    () => getAssetInformation(chainId, tokenAddress),
    [chainId, tokenAddress],
  );

  const { token } = useTokenByAddress(
    knownAssetDetails
      ? undefined
      : {
          address: tokenAddress,
          chainId: +chainId.toString(),
        },
  );

  const tokenDetails = useMemo(
    () => knownAssetDetails ?? token,
    [knownAssetDetails, token],
  );
  return (
    <p className={cn("flex items-center gap-1", className)}>
      {tokenDetails ? (
        tokenDetails?.logoURI ? (
          <span>
            <img
              src={tokenDetails?.logoURI}
              className="h-4 w-4 overflow-hidden rounded-full"
            />
          </span>
        ) : (
          <span className="h-4 w-4 overflow-hidden rounded-full bg-secondary text-center">
            <span className="text-xs">?</span>
          </span>
        )
      ) : (
        <Spinner className="h-4 w-4" />
      )}
      <span>{tokenDetails.symbol}</span>
    </p>
  );
};
