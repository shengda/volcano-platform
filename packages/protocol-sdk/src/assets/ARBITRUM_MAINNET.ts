import { NATIVE_CURRENCY_ADDRESS } from "../constants";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { TokenList } from "./types";

// TODO: Add these
export const GCOIN_ADDY_ARBITRUM = Address.ofStringOrThrow(
  "0x858531601f870182b9f5653c057666E296eb095b",
);
export const ECOIN_ADDY_ARBITRUM = Address.ofStringOrThrow(
  "0x5ffF876CA829A55d50293D68BAdDf50fD170A813",
);

export const ARBITRUM_MAINNET = {
  name: "Fountain ERC20 Arbitrum Mainnet",
  timestamp: "2024-04-20T12:00:15+00:00",
  keywords: ["fountain", "erc20", "eth", "mainnet", "cryptocowboyz"],
  version: {
    major: 0,
    minor: 0,
    patch: 0,
  },
  tokens: [
    {
      chainId: ChainId.ARBITRUM_MAINNET,
      address: NATIVE_CURRENCY_ADDRESS,
      symbol: "ETH",
      name: "Ether",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9",
      ),
      chainId: ChainId.ARBITRUM_MAINNET,
      symbol: "USDT",
      name: "Tether",
      decimals: 6,
      logoURI: "https://arbiscan.io/token/images/tether_32.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      ),
      chainId: ChainId.ARBITRUM_MAINNET,
      symbol: "USDC",
      name: "USD Coin",
      decimals: 6,
      logoURI:
        "https://tokens.1inch.io/0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1",
      ),
      chainId: ChainId.ARBITRUM_MAINNET,
      symbol: "DAI",
      name: "DaiStablecoin",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0x6b175474e89094c44da98b954eedeac495271d0f.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0x4Cb9a7AE498CEDcBb5EAe9f25736aE7d428C9D66",
      ),
      chainId: ChainId.ARBITRUM_MAINNET,
      symbol: "XAI",
      name: "Xai",
      decimals: 18,
      logoURI: "https://arbiscan.io/token/images/xaitoken_32.png?v=12",
    },
    {
      chainId: ChainId.ARBITRUM_MAINNET,
      address: GCOIN_ADDY_ARBITRUM,
      symbol: "GCOIN",
      name: "Good Coin",
      decimals: 6,
      logoURI:
        "https://www.creativefabrica.com/wp-content/uploads/2021/12/13/Angel-icon-Graphics-21654311-1.png",
    },
    {
      chainId: ChainId.ARBITRUM_MAINNET,
      address: ECOIN_ADDY_ARBITRUM,
      symbol: "ECOIN",
      name: "Evil Coin",
      decimals: 8,
      logoURI: "https://cdn-icons-png.flaticon.com/512/4332/4332684.png",
    },
  ],
} as const satisfies TokenList;
