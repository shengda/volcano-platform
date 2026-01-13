import { config } from "@fountain/drizzle/src/config";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const ZERO_EX_HEADERS = {
  "0x-api-key": config("swap.0x.apiKey"),
};

export const getZeroExUrl = (chainId: ChainId) => {
  switch (chainId) {
    case ChainId.ETH_MAINNET:
      return "https://api.0x.org";
    case ChainId.ETH_SEPOLIA:
      return "https://sepolia.api.0x.org";
    case ChainId.BASE_MAINNET:
      return "https://base.api.0x.org";
    case ChainId.ARBITRUM_MAINNET:
      return "https://arbitrum.api.0x.org";
    default:
      throw new Error(`Unsupported chainId ${chainId}`);
  }
};
