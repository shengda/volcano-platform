import { getWalletConnecter } from "..";
import { useNavigateOrg } from "../../organization";
import WalletConnectWallet from "../wallet";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export const useGetWalletConnecter = (
  props:
    | {
        safeId: string;
        chainId: ChainId;
        safeAddress: Address;
      }
    | undefined,
) => {
  const navigate = useNavigateOrg();
  const [wc, setWc] = useState<WalletConnectWallet | undefined>(undefined);
  return useQuery({
    queryKey: [
      "wallet-connector",
      props?.chainId.toString(),
      props?.safeAddress.toString(),
    ],
    queryFn: async () => {
      if (!props) {
        return null;
      }
      // this is dumb but at least locally it reduces the number of redeclarations of onSessionPropsoe and onRequest
      // which was causing memory leak issues
      if (wc) {
        return wc;
      }
      const { chainId, safeAddress, safeId } = props;
      const walletConnecter = await getWalletConnecter();
      setWc(walletConnecter);
      walletConnecter.onSessionPropose(async (e) => {
        await walletConnecter.approveSession(e, chainId, safeAddress, {
          capabilities: JSON.stringify({
            [safeAddress]: {
              [`0x${Number(chainId).toString(16)}`]: {
                atomicBatch: {
                  supported: true,
                },
              },
            },
          }),
        });
      });

      walletConnecter.onRequest(async (e) => {
        const urlEncodedRequest = encodeURIComponent(JSON.stringify(e));
        navigate(`/walletconnect/${safeId}/${chainId}/${urlEncodedRequest}`);
      });
      return walletConnecter;
    },
  });
};
