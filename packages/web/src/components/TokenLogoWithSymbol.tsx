import { cn } from "../lib/utils";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useMemo } from "react";

export const TokenLogoWithSymbol: React.FC<{
  token: TokenBasicInfo & { chainId?: ChainId };
  showChain?: boolean;
  className?: string;
}> = ({ className, token, showChain }) => {
  const chain = useMemo(() => {
    if (!token.chainId) return undefined;
    return getNetworkByChainId(token.chainId);
  }, [token.chainId]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {token?.logoURI ? (
        <img src={token.logoURI} alt={token.symbol} className="h-5 w-5" />
      ) : (
        <img
          src={"https://cdn-icons-png.freepik.com/512/18/18593.png"}
          alt={token?.symbol ?? "Unknown"}
          className="h-5 w-5"
        />
      )}
      <div className="flex flex-col">
        <p className="text-sm">{token?.symbol ?? "Unknown"}</p>
        {showChain && chain && (
          <p className="text-2xs text-muted">{chain.name}</p>
        )}
      </div>
    </div>
  );
};
