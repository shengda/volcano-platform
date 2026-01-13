import { NATIVE_CURRENCY_ADDRESS } from "../constants";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { TokenList } from "./types";

// Custom playground tokens
export const GCOIN_ADDY_SEPOLIA = Address.ofStringOrThrow(
  "0xcD887a5F11d64C14C3Bf5d088CFae07094B391CF",
);
export const ECOIN_ADDY_SEPOLIA = Address.ofStringOrThrow(
  "0x4dC92EC70f4231ce2F44B9b7349ddc0E563699CC",
);
export const GE_PAIR_ADDY_SEPOLIA = Address.ofStringOrThrow(
  "0x89627678e76E112B7BA2B3b5cE63b927EB1EF33d",
);

export const ETH_SEPOLIA = {
  name: "Fountain ERC20 Sepolia",
  timestamp: "2024-04-20T12:00:15+00:00",
  keywords: ["fountain", "erc20", "testnet", "sepolia", "cryptocowboyz"],
  version: {
    major: 0,
    minor: 0,
    patch: 0,
  },
  tokens: [
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: NATIVE_CURRENCY_ADDRESS,
      symbol: "ETH",
      name: "Ether Test",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0x0Be505BD3Af2B6C16b1f2db06867034792FF2443",
      ),
      symbol: "USDC",
      name: "USD Coin Test",
      decimals: 6,
      logoURI:
        "https://tokens.1inch.io/0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0xfff9976782d46cc05630d1f6ebab18b2324d6b14",
      ),
      symbol: "WETH",
      name: "Wrapped Ether",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0x3C0dd477EaACb3c851ac68671925cEf73391f772",
      ),
      symbol: "Fake WETH",
      name: "Fake Wrapped Ether",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      ),
      symbol: "UNI",
      name: "Uniswap",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0x1f9840a85d5af5bf1d1762f925bdaddc4201f984.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0x779877a7b0d9e8603169ddbd7836e478b4624789",
      ),
      symbol: "LINK",
      name: "ChainLink",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0x514910771af9ca656af840dff83e8264ecf986ca.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0xBAe7F4d8E9DaDaf24F72f02E43036Bbb00144930",
      ),
      symbol: "AUSD",
      name: "Acala Dollar",
      decimals: 8,
      logoURI: "https://s2.coinmarketcap.com/static/img/coins/64x64/20411.png",
    },

    {
      chainId: ChainId.ETH_SEPOLIA,
      address: Address.ofStringOrThrow(
        "0x29f2D40B0605204364af54EC677bD022dA425d03",
      ),
      symbol: "NOLA",
      name: "Nola Coin",
      decimals: 8,
      logoURI: "https://s2.coinmarketcap.com/static/img/coins/64x64/20000.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: GCOIN_ADDY_SEPOLIA,
      symbol: "GCOIN",
      name: "Good Coin",
      decimals: 18,
      logoURI:
        "https://www.creativefabrica.com/wp-content/uploads/2021/12/13/Angel-icon-Graphics-21654311-1.png",
    },
    {
      chainId: ChainId.ETH_SEPOLIA,
      address: ECOIN_ADDY_SEPOLIA,
      symbol: "ECOIN",
      name: "Evil Coin",
      decimals: 18,
      logoURI: "https://cdn-icons-png.flaticon.com/512/4332/4332684.png",
    },
  ],
} as const satisfies TokenList;

export const ZERO_EX_SEPOLIA_TOKEN_SYMBOLS = ["ETH", "UNI", "LINK", "NOLA"];
