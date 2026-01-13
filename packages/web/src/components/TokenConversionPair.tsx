import { OrganizationSafeWithBalances } from "../safes/hooks/useOrganizationSafesWithBalances";
import { TokensSelect } from "./TokensSelect";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

interface TokenConversionPairProps {
  sellToken: TokenBasicInfo | undefined;
  buyToken: TokenBasicInfo | undefined;
  setSellToken: (token: TokenBasicInfo | undefined) => void;
  setBuyToken: (token: TokenBasicInfo | undefined) => void;
  safe: OrganizationSafeWithBalances | undefined;
}

export const TokenConversionPair = ({
  sellToken,
  buyToken,
  setSellToken,
  setBuyToken,
  safe,
}: TokenConversionPairProps) => {
  return (
    <div className="flex flex-row items-center gap-2">
      <TokensSelect
        multiple={false}
        value={sellToken}
        onChange={setSellToken}
        chainId={safe?.chainId}
        filter={(token) => token.address !== buyToken?.address}
        label="Token to sell"
        placeholder="Token to sell"
        disabled={!safe}
      />
      <ArrowRightIcon className="h-8 w-8" />
      <p className="text-sm">Into</p>
      <ArrowRightIcon className="h-8 w-8" />
      <TokensSelect
        multiple={false}
        value={buyToken}
        onChange={setBuyToken}
        chainId={safe?.chainId}
        filter={(token) => token.address !== sellToken?.address}
        label="Token to buy"
        placeholder="Token to buy"
        disabled={!safe}
      />
    </div>
  );
};
