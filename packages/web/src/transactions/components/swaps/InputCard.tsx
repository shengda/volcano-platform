import {
  AmountInputUnit,
  TokenAmountInput,
} from "../../../components/TokenAmountInput";
import { TokensSelect } from "../../../components/TokensSelect";
import { Card } from "../../../ui";
import { Button } from "../../../ui/components/Button";
import { Divider } from "../../../ui/components/Divider";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const InputCard = ({
  title,
  type,
  typeToSync,
  chainId,
  unit,
  onClickMax,
  selectedAsset,
  onChangeAsset,
  value,
  maxValue,
  calculateNewSwapData,
  onChangeUnit,
  disabledAssetSelect,
  disabled,
  tokenFilter,
  enabledUnits = ["absolute", "percentage"],
}: Readonly<{
  title: string | undefined;
  type: "input" | "output";
  typeToSync: "input" | "output" | undefined;
  unit: AmountInputUnit;
  onChangeUnit: ((unit: AmountInputUnit) => void) | undefined;
  chainId: ChainId;
  selectedAsset?: TokenBasicInfo | undefined;
  value?: string;
  maxValue?: string;
  onClickMax?: () => void;
  onChangeAsset: (token?: TokenBasicInfo) => void;
  calculateNewSwapData: (value: string | undefined) => void;
  disabledAssetSelect?: boolean;
  disabled?: boolean;
  tokenFilter?: (token: TokenBasicInfo) => boolean;
  enabledUnits?: AmountInputUnit[];
}>) => {
  return (
    <Card>
      {title && (
        <>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-medium text-headings">{title}</p>
            {onClickMax && (
              <Button variant="outlined" size="xs" onClick={onClickMax}>
                MAX
              </Button>
            )}
          </div>
          <Divider />
        </>
      )}
      <div className="mt-4">
        <TokenAmountInput
          valueBox={{ value: value?.toString(), unit }}
          maxValue={maxValue?.toString()}
          syncWithParent={type === typeToSync}
          onChange={(e) => calculateNewSwapData(e)}
          onChangeUnit={onChangeUnit}
          containerClassName="border-none p-0"
          token={selectedAsset}
          className="!w-full"
          disabled={disabled}
          enabledUnits={enabledUnits}
          suffix={
            <div>
              <TokensSelect
                multiple={false}
                filter={tokenFilter}
                onChange={onChangeAsset}
                className="w-max"
                chainId={chainId}
                value={selectedAsset}
                disabled={disabledAssetSelect}
              />
            </div>
          }
        />
      </div>
    </Card>
  );
};
