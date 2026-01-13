import { ContractNetworksConfig } from "@safe-global/protocol-kit";

let CONTRACT_NETWORKS: ContractNetworksConfig | undefined = undefined;

export function setContractNetworks(c: typeof CONTRACT_NETWORKS): void {
  CONTRACT_NETWORKS = c;
}

export function getContractNetworks(): typeof CONTRACT_NETWORKS {
  return CONTRACT_NETWORKS;
}
