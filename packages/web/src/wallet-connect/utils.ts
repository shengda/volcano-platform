import { EIP155 } from "./constants";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import type { ProposalTypes, SessionTypes } from "@walletconnect/types";

export const isPairingUri = (uri: string): boolean => {
  return uri.startsWith("wc:");
};

export const getEip155ChainId = (chainId: string): string => {
  return `${EIP155}:${chainId}`;
};

export const getSafeAddressFromAccount = (account: string): string => {
  const parts = account.split(":");
  return parts[parts.length - 1] ?? "";
};

export const buildAccountFromSafeAddress = (
  safeAddress: string,
  chainId: ChainId,
): string => {
  return `${getEip155ChainId(chainId)}:${safeAddress}`;
};

export const stripEip155Prefix = (eip155Address: string): string => {
  return eip155Address.split(":").pop() ?? "";
};

export const isSafePassApp = (origin: string) => {
  return origin.includes("community.safe.global");
};

export const getPeerName = (
  peer: SessionTypes.Struct["peer"] | ProposalTypes.Struct["proposer"],
): string => {
  return peer.metadata?.name || peer.metadata?.url || "";
};

export const splitError = (message: string): string[] => {
  return message.split(/: (.+)/).slice(0, 2);
};
