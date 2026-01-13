import { SwapDataType } from "../transactions/components/swaps/SwapCard";
import { LiFiSwapDataType } from "../transactions/components/swaps/SwapLifi";
import { BRIDGES, EXCHANGES } from "@fountain/protocol-sdk";

export const cardClasses = "rounded-xl p-5 bg-white";
export const linkClasses =
  "cursor-pointer font-medium text-action-primary underline hover:!text-action-primary";

type BooleanToString = "true" | "false";

export const ERROR_CLASS_NAMES = {
  true: "border-error focus:ring-error focus:ring-2",
  false: "focus:ring-focus focus:ring-2",
} as const satisfies Record<BooleanToString, string>;

export const ERROR_TEXT_CLASS_NAMES = {
  true: "text-error",
  false: "text-muted",
} as const satisfies Record<BooleanToString, string>;

export const DEFAULT_SWAP_DATA: SwapDataType = {
  pay: {
    asset: undefined,
    value: undefined,
    unit: "absolute",
  },
  receive: {
    asset: undefined,
    value: undefined,
    unit: "absolute",
  },
  slippage: "0.5",
};

export const DEFAULT_LIFI_SWAP_DATA: LiFiSwapDataType = {
  pay: {
    chain: undefined,
    asset: undefined,
    value: undefined,
    unit: "absolute",
  },
  receive: {
    chain: undefined,
    asset: undefined,
    value: undefined,
    unit: "absolute",
  },
  slippage: "0.5",
  toAddress: undefined,
  toAddressChains: [],
  fromAddress: undefined,
  priority: "CHEAPEST",
  allowExchanges: EXCHANGES.map((e) => e.lifiKey),
  allowBridges: BRIDGES.map((b) => b.lifiKey),
};
