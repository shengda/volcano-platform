import { config } from ".";
import { setAdapter, setAlchemy, setProvider } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export function setProtocolProviders() {
  // Set the provider for the sepolia testnet
  setProvider(ChainId.ETH_SEPOLIA, config("protocol.sepolia.rpcUrl"));
  setAdapter(ChainId.ETH_SEPOLIA);
  setAlchemy(ChainId.ETH_SEPOLIA, {
    apiKey: config("protocol.alchemy.apiKey"),
  });

  // Set the provider for the mainnet
  setProvider(ChainId.ETH_MAINNET, config("protocol.mainnet.rpcUrl"));
  setAdapter(ChainId.ETH_MAINNET);
  setAlchemy(ChainId.ETH_MAINNET, {
    apiKey: config("protocol.alchemy.apiKey"),
  });

  // Set the provider for the base mainnet
  setProvider(ChainId.BASE_MAINNET, config("protocol.base.rpcUrl"));
  setAdapter(ChainId.BASE_MAINNET);
  setAlchemy(ChainId.BASE_MAINNET, {
    apiKey: config("protocol.alchemy.apiKey"),
  });

  // Set the provider for the arbitrum mainnet
  setProvider(ChainId.ARBITRUM_MAINNET, config("protocol.arbitrum.rpcUrl"));
  setAdapter(ChainId.ARBITRUM_MAINNET);
  setAlchemy(ChainId.ARBITRUM_MAINNET, {
    apiKey: config("protocol.alchemy.apiKey"),
  });
}
