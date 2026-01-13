import { wagmiConfigData } from "../../lib/wagmi";
import { setProtocolProvider } from "../utils";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { getDefaultConfig, RainbowKitProvider } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { BrowserProvider } from "ethers";
import { PropsWithChildren, useEffect } from "react";
import { useAccount, WagmiProvider } from "wagmi";

const InternalWalletProvider = ({
  children,
}: PropsWithChildren): JSX.Element => {
  const { chainId } = useAccount();
  useEffect(() => {
    if (window && window.ethereum && chainId) {
      (async () => {
        const provider = new BrowserProvider(window.ethereum);
        const walletSigner = await provider.getSigner();
        const _chainId = ChainId.ofIntOrThrow(BigInt(chainId));
        // Since @fountain/protocol-sdk uses ethers, we need to set the provider and signer
        // using ethers adapters.
        setProtocolProvider(provider, walletSigner, _chainId);
      })();
    }
  }, [chainId]);
  return <>{children}</>;
};

const config = getDefaultConfig({
  ...wagmiConfigData,
  appName: "Fountain",
  projectId: import.meta.env["VITE_WALLET_CONNECT_CLIENT_ID"],
});
const queryClient = new QueryClient();
export function WalletProvider({ children }: PropsWithChildren): JSX.Element {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <InternalWalletProvider>{children}</InternalWalletProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
