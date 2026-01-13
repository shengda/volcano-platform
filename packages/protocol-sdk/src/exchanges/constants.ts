import { Exchange } from "./types";

export const EXCHANGES = [
  {
    lifiKey: "dodo",
    name: "DODO",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/dodo.png",
  },
  {
    lifiKey: "paraswap",
    name: "ParaSwap",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/paraswap.png",
  },
  {
    lifiKey: "enso",
    name: "Enso",
    logoURI: "https://www.enso.finance/favicon.ico",
  },
  {
    lifiKey: "propeller",
    name: "PropellerSwap",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/propeller.png",
  },
  {
    lifiKey: "1inch",
    name: "1inch",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/oneinch.png",
  },
  {
    lifiKey: "0x",
    name: "0x",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/zerox.png",
  },
  {
    lifiKey: "uniswap",
    name: "UniswapV2",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/uniswap.png",
  },
  {
    lifiKey: "sushiswap",
    name: "SushiSwap",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/sushi.png",
  },
  {
    lifiKey: "apeswap",
    name: "ApeSwap",
    logoURI: "https://apeswap.finance/logo.png",
  },
  {
    lifiKey: "verse",
    name: "Verse Dex",
    logoURI: "https://analytics.verse.bitcoin.com/logo.png",
  },
  {
    lifiKey: "lifidexaggregator",
    name: "LI.FI DEX Aggregator",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/exchanges/lifidexaggregator.svg",
  },
] as const satisfies Exchange[];

export type LiFiExchangeKey = (typeof EXCHANGES)[number]["lifiKey"];
