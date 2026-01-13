import { Avatar } from "./Avatar";
import { AvatarSize } from "./Avatar.types";
import { TOKEN_INFO_BY_CHAIN_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export const AssetAvatar = ({
  chainId,
  tokenAddress,
  size,
}: Readonly<{
  chainId: ChainId;
  tokenAddress: Address;
  size?: AvatarSize;
}>) => {
  const assetInfo = useMemo(() => {
    return TOKEN_INFO_BY_CHAIN_ADDRESS.get(
      ChainAddress.of(chainId, tokenAddress),
    );
  }, [chainId, tokenAddress]);

  return <Avatar src={assetInfo?.logoURI} size={size} type="asset" />;
};
