import { Avatar } from "../../ui/components/Avatar";
import { SelectInput } from "../../ui/components/Select";
import { formatUSDAmount } from "../../utils/assets";
import { TOKEN_INFO_BY_CHAIN_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { ReactNode, useMemo } from "react";

export const AssetSelectInput = ({
  value,
  onChange,
  assets,
  disabled,
}: Readonly<{
  value: string | undefined;
  onChange?: (value: string | undefined) => void;
  assets?: ReadonlyArray<{
    price?: number;
    symbol: string;
    chainId: ChainId;
    tokenAddress: Address;
  }>;
  disabled?: boolean;
}>) => {
  const assetsMapped = useMemo((): ReadonlyArray<{
    value: string;
    label: ReactNode;
  }> => {
    if (!assets) return [];

    return assets?.map((bal) => {
      const tokenInfo = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
        ChainAddress.of(bal.chainId, bal.tokenAddress),
      );

      return {
        value: bal.tokenAddress,
        label: (
          <div className="flex items-center gap-2">
            <Avatar src={tokenInfo?.logoURI} type="asset" size="xs" />
            <p className="text-sm font-medium text-headings">
              {tokenInfo?.symbol}
            </p>
            {!!bal?.price && (
              <p className="text-xs font-normal text-muted">
                ~ {formatUSDAmount(bal.price)} USD
              </p>
            )}
          </div>
        ),
      };
    });
  }, [assets]);

  return (
    <SelectInput
      options={assetsMapped}
      value={value}
      onChange={onChange}
      placeholder="Select Asset"
      className="border-none"
      showLabel={false}
      disabled={disabled}
    />
  );
};
