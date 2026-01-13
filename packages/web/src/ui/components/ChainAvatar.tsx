import { Avatar } from "./Avatar";
import { AvatarSize } from "./Avatar.types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

const getChainAvatar = (chainId?: ChainId) => {
  if (!chainId) return "";
  const network = getNetworkByChainId(chainId);
  return network?.logoUrl || "";
};

export const ChainAvatar = ({
  chainId,
  size,
}: Readonly<{ chainId?: ChainId; size?: AvatarSize }>) => {
  return <Avatar size={size} src={getChainAvatar(chainId)} type="asset" />;
};
