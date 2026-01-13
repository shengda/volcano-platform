import { Button } from "../../../components/ui/Button";
import { Card, Divider } from "../../../ui";
import { ExchangesModal } from ".././ExchangesModal";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ArrowRightIcon } from "@heroicons/react/16/solid";
import { useMemo, useState } from "react";

export const SelectedChainAndToken = ({
  chainId,
  token,
  onClick,
}: {
  chainId: ChainId;
  token: TokenBasicInfo;
  onClick?: () => void;
}) => {
  const chain = useMemo(() => {
    return getNetworkByChainId(chainId);
  }, [chainId]);

  return (
    <div
      className="flex items-center gap-3 rounded-md p-2 hover:cursor-pointer hover:bg-gray-50"
      onClick={onClick}
    >
      <img src={token.logoURI} alt={token.name} className="h-10 w-10" />
      <div>
        <p className="text-sm text-body">{token.name}</p>
        <p className="text-xs text-muted">{chain?.name}</p>
      </div>
    </div>
  );
};

export type SwapPair = {
  fromChain?: ChainId;
  toChain?: ChainId;
  inputToken?: TokenBasicInfo;
  outputToken?: TokenBasicInfo;
};

type Props = {
  pair: SwapPair;
  onChange: (swapPair: SwapPair) => void;
  isTemplate?: boolean;
};

export const SwapPairSelect = ({ pair, onChange, isTemplate }: Props) => {
  const [openSelectorFor, setOpenSelectorFor] = useState<"input" | "output">();

  const handleChainIdChange = (chainId: ChainId) => {
    if (openSelectorFor === "input") {
      onChange({ ...pair, fromChain: chainId, inputToken: undefined });
    } else {
      onChange({ ...pair, toChain: chainId, outputToken: undefined });
    }
  };

  const handleTokenChange = (token: TokenBasicInfo) => {
    if (openSelectorFor === "input") {
      onChange({ ...pair, inputToken: token });
    } else {
      onChange({ ...pair, outputToken: token });
    }

    setOpenSelectorFor(undefined);
  };

  const disabledTokens = useMemo(() => {
    // If swapping between the same chain, disable the token that is already selected

    if (pair.fromChain === undefined || pair.fromChain !== pair.toChain) {
      return;
    }

    if (openSelectorFor === "input") {
      if (pair.outputToken === undefined) return;
      return [pair.outputToken];
    }

    if (pair.inputToken === undefined) return;
    return [pair.inputToken];
  }, [pair, openSelectorFor]);

  return (
    <>
      <div className="flex items-center gap-3">
        <Card className="flex w-full flex-col gap-2">
          <p>From</p>
          <Divider />
          {pair.fromChain && pair.inputToken ? (
            <SelectedChainAndToken
              chainId={pair.fromChain}
              token={pair.inputToken}
              onClick={() => setOpenSelectorFor("input")}
            />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-max"
              onClick={() => setOpenSelectorFor("input")}
            >
              Select a token
            </Button>
          )}
        </Card>
        <Button size="icon" className="w-20 rounded-full" type="button">
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
        <Card className="flex w-full flex-col gap-2">
          <p>To</p>
          <Divider />
          {pair.toChain && pair.outputToken ? (
            <SelectedChainAndToken
              chainId={pair.toChain}
              token={pair.outputToken}
              onClick={() => setOpenSelectorFor("output")}
            />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-max"
              onClick={() => setOpenSelectorFor("output")}
            >
              Select chain and token{" "}
            </Button>
          )}
        </Card>
      </div>
      <ExchangesModal
        open={!!openSelectorFor}
        inputOrOutput={openSelectorFor}
        chainId={openSelectorFor === "input" ? pair.fromChain : pair.toChain}
        token={openSelectorFor === "input" ? pair.inputToken : pair.outputToken}
        onChainIdChange={handleChainIdChange}
        onTokenChange={handleTokenChange}
        onClose={() => setOpenSelectorFor(undefined)}
        disableChainSelect={!isTemplate && openSelectorFor === "input"}
        disabledTokens={disabledTokens}
      />
    </>
  );
};
