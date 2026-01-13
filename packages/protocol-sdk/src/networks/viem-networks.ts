import { mainnet, sepolia, goerli, base, arbitrum } from "viem/chains";

const VIEM_NETWORKS = [mainnet, sepolia, goerli, base, arbitrum] as const;

export const SUPPORTED_VIEM_NETWORKS: Record<
  (typeof VIEM_NETWORKS)[number]["name"],
  (typeof VIEM_NETWORKS)[number]
> = {
  Ethereum: mainnet,
  Goerli: goerli,
  Sepolia: sepolia,
  Base: base,
  "Arbitrum One": arbitrum,
} as const;
