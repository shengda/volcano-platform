import { AmountInput } from "../../ui/components/AmountInput";
import { TokenAmountInput } from "../TokenAmountInput";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import DefiUtils from "defi-utils";
import { useEffect, useMemo, useState } from "react";

type Props = {
  asset: Readonly<
    TokenBasicInfo & { price: number; balance: bigint | undefined }
  >;
  setAmount: (amount: bigint | undefined) => void;
  disabled?: boolean;
};

const AssetAmountInputWithBalance: React.FC<Props> = ({
  asset,
  setAmount,
  disabled = false,
}) => {
  const [amountInput, setAmountInput] = useState<string>("");
  const [valueType, setValueType] = useState<"usd" | "unit">("unit");
  const [validationError, setValidationError] = useState<string | undefined>();

  const assetBalanceData = useMemo(() => {
    if (asset.balance === undefined) throw new Error("Balance is undefined");
    const valInBasicUnits = new DefiUtils(asset.balance.toString());

    return {
      unit: valInBasicUnits.toString(),
      usd: valInBasicUnits.toUSD(asset.price).toString(),
    };
  }, [asset]);

  const onChangeAmount = (value: string) => {
    setAmountInput(value);

    if (value.trim() === "") {
      setAmount(undefined);
      setValidationError(undefined);
      return;
    }

    const amountInBasicUnits =
      valueType === "usd"
        ? new DefiUtils(value).fromUSD(asset.price).toBasicUnits(asset.decimals)
        : new DefiUtils(value).toBasicUnits(asset.decimals);

    if (
      amountInBasicUnits.isZero() ||
      amountInBasicUnits.isLessThanOrEqualTo(assetBalanceData.unit)
    ) {
      setValidationError(undefined);
      setAmount(BigInt(amountInBasicUnits.toFixed(0, DefiUtils.ROUND_DOWN)));
      return;
    }

    setValidationError("Insufficient balance");
  };

  useEffect(() => {
    onChangeAmount("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueType]);

  const onClickMax = () => {
    const maxValue = new DefiUtils(
      valueType === "unit" ? assetBalanceData.unit : assetBalanceData.usd,
    )
      .toFullDecimals(asset.decimals)
      .toString();

    setAmountInput(maxValue);
    onChangeAmount(maxValue);
  };

  return (
    <AmountInput
      label="Amount"
      type={valueType}
      value={amountInput}
      asset={{
        symbol: asset.symbol,
        price: asset.price,
      }}
      onChangeType={setValueType}
      onClickMax={onClickMax}
      onChange={onChangeAmount}
      error={validationError}
      disabled={disabled}
    />
  );
};

// Component that renders an input field for selecting the amount of asset.
// If validateBalance is true, the component will additionally validate
// the amount against the safe's balance.
export const SmartContractAssetAmountField: React.FC<
  Props & Readonly<{ amount: bigint | undefined; validateBalance: boolean }>
> = ({
  asset: token,
  amount,
  setAmount,
  validateBalance,
  disabled = false,
}) => {
  return validateBalance ? (
    <AssetAmountInputWithBalance
      asset={token}
      setAmount={setAmount}
      disabled={disabled}
    />
  ) : (
    <TokenAmountInput
      token={token}
      valueBox={{ value: amount?.toString(), unit: "absolute" }}
      onChange={(e) => setAmount(BigInt(e))}
      label="Amount"
      showPrice={true}
    />
  );
};
