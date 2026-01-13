import {
  MAINNET_CHAIN_ID,
  SEPOLIA_CHAIN_ID,
  POLYGON_CHAIN_ID,
  BSC_CHAIN_ID,
  OPTIMISM_CHAIN_ID,
  FANTOM_CHAIN_ID,
  CELO_CHAIN_ID,
  AVALANCHE_CHAIN_ID,
  ARBITRUM_CHAIN_ID,
  BASE_CHAIN_ID,
} from "../resolvers/types";
import { ZeroExSupportedNetworks } from "./types";

export const CHAIN_ID_TO_ZERO_EX_URL: Record<ZeroExSupportedNetworks, string> =
  {
    [MAINNET_CHAIN_ID]: "https://api.0x.org",
    [SEPOLIA_CHAIN_ID]: "https://sepolia.api.0x.org",
    [POLYGON_CHAIN_ID]: "https://polygon.api.0x.org",
    [BSC_CHAIN_ID]: "https://bsc.api.0x.org",
    [OPTIMISM_CHAIN_ID]: "https://optimism.api.0x.org",
    [FANTOM_CHAIN_ID]: "https://fantom.api.0x.org",
    [CELO_CHAIN_ID]: "https://celo.api.0x.org",
    [AVALANCHE_CHAIN_ID]: "https://avalanche.api.0x.org",
    [ARBITRUM_CHAIN_ID]: "https://arbitrum.api.0x.org",
    [BASE_CHAIN_ID]: "https://base.api.0x.org",
  };

export const MAX_ZERO_EX_REFERRAL_FEE = 0.1;
export const DEFAULT_ZERO_EX_REFERRAL_FEE = 0.01;
