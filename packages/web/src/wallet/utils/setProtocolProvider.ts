import { setAdapter, setProvider } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { BrowserProvider, JsonRpcSigner } from "ethers";

export function setProtocolProvider(
  provider: BrowserProvider,
  signer: JsonRpcSigner,
  chainId: ChainId,
) {
  setProvider(chainId, provider);

  setAdapter(chainId, signer);
}
