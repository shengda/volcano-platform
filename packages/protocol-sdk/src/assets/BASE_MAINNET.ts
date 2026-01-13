import { NATIVE_CURRENCY_ADDRESS } from "../constants";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { TokenList } from "./types";

export const GCOIN_ADDY_BASE = Address.ofStringOrThrow(
  "0x673D9465044e67bC2813Ef249361f58D0B2d4ef4",
);
export const ECOIN_ADDY_BASE = Address.ofStringOrThrow(
  "0xDa2Ff0074B4d909aC7960467a1B7C802B94759A3",
);
export const GE_PAIR_ADDY_BASE = Address.ofStringOrThrow(
  "0x0085075BBA4a9d3726b0b489417C3Be9Ef9cb713",
);

export const BASE_MAINNET = {
  name: "Fountain ERC20 ETH Mainnet",
  timestamp: "2024-04-20T12:00:15+00:00",
  keywords: ["fountain", "erc20", "eth", "mainnet", "cryptocowboyz"],
  version: {
    major: 0,
    minor: 0,
    patch: 0,
  },
  tokens: [
    {
      chainId: ChainId.BASE_MAINNET,
      address: NATIVE_CURRENCY_ADDRESS,
      symbol: "ETH",
      name: "Ether",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      ),
      chainId: ChainId.BASE_MAINNET,
      symbol: "USDC",
      name: "USD Coin",
      decimals: 6,
      logoURI:
        "https://tokens.1inch.io/0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48.png",
    },
    {
      address: Address.ofStringOrThrow(
        "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
      ),
      chainId: ChainId.BASE_MAINNET,
      symbol: "DAI",
      name: "DaiStablecoin",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0x6b175474e89094c44da98b954eedeac495271d0f.png",
    },
    {
      chainId: ChainId.BASE_MAINNET,
      address: GCOIN_ADDY_BASE,
      symbol: "GCOIN",
      name: "Good Coin",
      decimals: 18,
      logoURI:
        "https://www.creativefabrica.com/wp-content/uploads/2021/12/13/Angel-icon-Graphics-21654311-1.png",
    },
    {
      chainId: ChainId.BASE_MAINNET,
      address: ECOIN_ADDY_BASE,
      symbol: "ECOIN",
      name: "Evil Coin",
      decimals: 18,
      logoURI: "https://cdn-icons-png.flaticon.com/512/4332/4332684.png",
    },
  ],
} as const satisfies TokenList;
