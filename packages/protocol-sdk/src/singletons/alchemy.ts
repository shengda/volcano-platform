import { SingletonStore } from "./types";
import { Alchemy, AlchemySettings, Network } from "alchemy-sdk";
import { ChainId } from "../types/ChainId";

const alchemy: SingletonStore<Alchemy> = {};

const getAlchemyNetwork = (chainId: ChainId) => {
  switch (chainId) {
    case ChainId.ETH_MAINNET:
      return Network.ETH_MAINNET;
    case ChainId.ETH_GOERLI:
      return Network.ETH_GOERLI;
    case ChainId.ETH_SEPOLIA:
      return Network.ETH_SEPOLIA;
    case ChainId.BASE_MAINNET:
      return Network.BASE_MAINNET;
    case ChainId.ARBITRUM_MAINNET:
      return Network.ARB_MAINNET;
    default:
      throw new Error(`Unsupported chainId ${chainId}`);
  }
};

export function getAlchemy(chainId: ChainId) {
  return alchemy[chainId];
}

export function setAlchemy(chainId: ChainId, settings: AlchemySettings) {
  const network = getAlchemyNetwork(chainId);
  alchemy[chainId.toString()] = new Alchemy({ ...settings, network });
}
