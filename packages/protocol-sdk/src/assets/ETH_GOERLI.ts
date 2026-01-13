import { NATIVE_CURRENCY_ADDRESS } from "../constants";
import { ChainId } from "../types/ChainId";
import { TokenList } from "./types";

export const ETH_GOERLI = {
  name: "Fountain ERC20 Goerli",
  timestamp: "2024-04-20T12:00:15+00:00",
  keywords: ["fountain", "erc20", "testnet", "goerli", "cryptocowboyz"],
  version: {
    major: 0,
    minor: 0,
    patch: 0,
  },
  tokens: [
    {
      chainId: ChainId.ETH_GOERLI,
      address: NATIVE_CURRENCY_ADDRESS,
      symbol: "ETH",
      name: "Ether Test",
      decimals: 18,
      logoURI:
        "https://tokens.1inch.io/0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee.png",
    },
  ],
} as const satisfies TokenList;
