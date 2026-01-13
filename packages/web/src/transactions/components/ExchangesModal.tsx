import { Dialog, DialogContent, DialogTitle } from "../../components/ui/Dialog";
import { InputText } from "../../ui";
import { Tooltip } from "../../ui/components/Tooltip";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import {
  getNetworkByChainId,
  SUPPORTED_NETWORKS,
} from "@fountain/protocol-sdk/src/networks";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { MagnifyingGlassIcon } from "@heroicons/react/16/solid";
import { useEffect, useMemo, useState } from "react";
import { FixedSizeList } from "react-window";
import { twMerge } from "tailwind-merge";

export const ExchangesModal = ({
  chainId,
  token,
  open,
  inputOrOutput,
  onClose,
  onChainIdChange,
  onTokenChange,
  disabledTokens,
  disableChainSelect,
}: Readonly<{
  chainId?: ChainId;
  token?: TokenBasicInfo;
  open: boolean;
  inputOrOutput?: "input" | "output";
  disableChainSelect?: boolean;
  disabledTokens?: TokenBasicInfo[];
  onChainIdChange: (chainId: ChainId) => void;
  onTokenChange: (token: TokenBasicInfo) => void;
  onClose: () => void;
}>) => {
  const [searchTerm, setSearchTerm] = useState("");

  const disabledTokenAddresses = useMemo(
    () => disabledTokens?.map((token) => token.address) ?? [],
    [disabledTokens],
  );

  useEffect(() => {
    setSearchTerm("");
  }, [open]);

  const filteredTokens = useMemo(() => {
    if (!chainId) return [];
    const availableTokens =
      getNetworkByChainId(chainId)?.tokens.tokens.map((token) => token) ?? [];

    const term = searchTerm.trim().toLowerCase();

    return availableTokens.filter(
      (t) =>
        (t.name.toLowerCase().includes(term) ||
          t.symbol.toLowerCase().includes(term) ||
          t.address.toLowerCase().includes(term)) &&
        !disabledTokenAddresses?.includes(t.address),
    );
  }, [chainId, searchTerm, disabledTokenAddresses]);

  const Row = ({
    index,
    style,
  }: {
    index: number;
    style: React.CSSProperties;
  }) => {
    const rowToken = filteredTokens[index];
    return rowToken === undefined ? null : (
      <button
        style={style}
        className={twMerge(
          "flex max-h-[64px] min-h-[64px] items-center gap-3 rounded-md p-2 hover:bg-gray-50",
          token?.address === rowToken.address &&
            "border border-action bg-gray-50 hover:cursor-default",
        )}
        key={rowToken.address}
        onClick={() => onTokenChange(rowToken)}
      >
        <img src={rowToken.logoURI} className="h-10 w-10" />
        <div className="text-left">
          <p className="mb-1 text-headings">{rowToken.name}</p>
          <p className="text-sm text-muted">{rowToken.symbol}</p>
        </div>
      </button>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-120">
        <DialogTitle className="text-center text-lg font-semibold">
          Exchange {inputOrOutput === "input" ? "from" : "to"}
        </DialogTitle>
        <div className="grid grid-cols-5 items-center justify-between gap-2">
          {SUPPORTED_NETWORKS.map((network) => (
            <Tooltip title={network.name} key={network.chainId}>
              <div
                className={twMerge(
                  "flex aspect-square items-center justify-center rounded-md border hover:cursor-pointer",
                  !disableChainSelect && "hover:border-action hover:bg-gray-50",
                  chainId === network.chainId &&
                    "border-action bg-gray-50 hover:cursor-default",
                  disableChainSelect &&
                    chainId !== network.chainId &&
                    "opacity-50 hover:cursor-not-allowed",
                )}
                onClick={
                  disableChainSelect
                    ? undefined
                    : () => onChainIdChange(network.chainId)
                }
              >
                <img
                  src={network.logoUrl}
                  alt={network.name}
                  className="h-10 w-10"
                />
              </div>
            </Tooltip>
          ))}
        </div>
        {chainId && (
          <>
            <InputText
              leftIcon={
                <MagnifyingGlassIcon className="size-5 text-action-tertiary-disabled" />
              }
              value={searchTerm}
              placeholder={
                !searchTerm ? "Search by token name or address..." : ""
              }
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FixedSizeList
              height={320}
              itemCount={filteredTokens.length}
              itemSize={64}
            >
              {Row}
            </FixedSizeList>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
