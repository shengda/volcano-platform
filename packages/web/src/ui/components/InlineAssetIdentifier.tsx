import { AssetAvatar } from "./AssetAvatar";
import { TOKEN_INFO_BY_CHAIN_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export const InlineAssetIdentifier = ({
  chainId,
  tokenAddress,
}: Readonly<{ chainId: ChainId; tokenAddress: Address }>) => {
  const assetSymbol = useMemo(() => {
    return TOKEN_INFO_BY_CHAIN_ADDRESS.get(
      ChainAddress.of(chainId, tokenAddress),
    )?.symbol;
  }, [chainId, tokenAddress]);
  return (
    <div className="flex items-center gap-2xs text-sm text-body">
      <AssetAvatar chainId={chainId} tokenAddress={tokenAddress} />
      {assetSymbol}
    </div>
  );
};
