import { Bridge } from "./types";

export const BRIDGES = [
  {
    name: "Hop",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/hop.png",
    lifiKey: "hop",
  },
  {
    name: "Celer cBridge",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/cbridge.svg",
    lifiKey: "cbridge",
  },
  {
    name: "Optimism Gateway",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/optimism.png",
    lifiKey: "optimism",
  },
  {
    name: "Arbitrum Bridge",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/arbitrum.png",
    lifiKey: "arbitrum",
  },
  {
    lifiKey: "hyphen",
    name: "Hyphen",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/hyphen.png",
  },
  {
    lifiKey: "across",
    name: "Across",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/acrossv2.png",
  },
  {
    lifiKey: "stargate",
    name: "Stargate",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/5685c638772f533edad80fcb210b4bb89e30a50f/src/assets/icons/bridges/stargate.png",
  },
  {
    lifiKey: "gnosis",
    name: "Gnosis Bridge",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/gnosis.png",
  },
  {
    lifiKey: "omni",
    name: "Omni Bridge",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/omni.png",
  },
  {
    lifiKey: "amarok",
    name: "Connext",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/connext.png",
  },
  {
    lifiKey: "celercircle",
    name: "Circle CCTP",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/circle.png",
  },
  {
    lifiKey: "allbridge",
    name: "Allbridge",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/allbridge.png",
  },
  {
    lifiKey: "celerim",
    name: "CelerIM",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/cbridge.svg",
  },
  {
    lifiKey: "thorswap",
    name: "Thorswap",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/thorswap.png",
  },
  {
    lifiKey: "symbiosis",
    name: "Symbiosis",
    logoURI: "https://avatars.githubusercontent.com/u/84317013?s=200&v=4",
  },
  {
    lifiKey: "squid",
    name: "Squid",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/squid.png",
  },
  {
    lifiKey: "stargateV2",
    name: "StargateV2 (Fast mode)",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/5685c638772f533edad80fcb210b4bb89e30a50f/src/assets/icons/bridges/stargate.png",
  },
  {
    lifiKey: "mayan",
    name: "Mayan",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/main/src/assets/icons/bridges/mayan.png",
  },
  {
    lifiKey: "stargateV2Bus",
    name: "StargateV2 (Economy mode)",
    logoURI:
      "https://raw.githubusercontent.com/lifinance/types/5685c638772f533edad80fcb210b4bb89e30a50f/src/assets/icons/bridges/stargate.png",
  },
] as const satisfies Bridge[];

export type LiFiBridgeKey = (typeof BRIDGES)[number]["lifiKey"];
