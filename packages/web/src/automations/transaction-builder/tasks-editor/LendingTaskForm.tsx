import { Button } from "../../../components/ui/Button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { useGetTokensAndMaxAmountForSafe } from "../../../hooks/useGetTokensAndMaxAmountForSafe";
import { OrganizationSafeWithBalances } from "../../../safes/hooks/useOrganizationSafesWithBalances";
import { InputCard } from "../../../transactions/components/swaps/InputCard";
import { AaveIcon } from "../../../ui/assets/AaveIcon";
import { titleCase } from "../../../utils";
import { LendingAction, LendingData } from "./tasks.types";
import { TokenBasicInfo } from "@fountain/protocol-sdk";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { AcceptedHealthFactor } from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/types";
import { CheckIcon, TrashIcon } from "@heroicons/react/24/outline";
import React, { useMemo, useState } from "react";

export type LendingTaskFormBaseProps = {
  chainId: ChainId | undefined;
  value?: LendingData;
  disabled?: boolean;
  isAutomation?: boolean;
  onChange?: (value: LendingData) => void;
  onDelete?: () => void;
};

export type LendingTaskFormProps = LendingTaskFormBaseProps &
  (
    | {
        isTemplate: true;
        safe?: undefined;
      }
    | { isTemplate?: false; safe: OrganizationSafeWithBalances | undefined }
  );

export const LendingTaskForm: React.FC<LendingTaskFormProps> = ({
  safe,
  chainId,
  isAutomation,
  value,
  disabled,
  onChange,
  onDelete,
  isTemplate,
}) => {
  const [poolType, setPoolType] = useState(value?.poolType ?? "aave_v3");
  const [token, setToken] = useState(value?.token);
  const [amount, setAmount] = useState(value?.amountBN);
  const [action, setAction] = useState(value?.action ?? "deposit");

  const { tokensWithBalance, maxAmount } = useGetTokensAndMaxAmountForSafe({
    safe,
    token,
  });

  const filterTokens = (token: TokenBasicInfo) => {
    if (isTemplate) return true;
    // If not automation, filter out tokens with 0 balance
    const allowBalance =
      !isAutomation && action === "deposit" // if action is withdraw, we let u decide how much to withdraw
        ? !!tokensWithBalance?.find((t) => t.address === token.address)
            ?.balanceBN
        : true;

    return allowBalance;
  };

  const { disableSaving, handleSave } = useMemo(() => {
    if (!poolType || !token || !amount) return { disableSaving: true };
    return {
      disableSaving: false,
      handleSave: () =>
        onChange?.({ poolType, action, token, amountBN: amount }),
    };
  }, [poolType, token, amount, onChange, action]);

  ///////
  // pool select
  // token select (only certain kinds work)
  // amount input
  ///////

  return (
    <div className="flex flex-col gap-2">
      <Select
        value={action}
        onValueChange={(v) => setAction(v as LendingAction)}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {(["deposit", "withdraw", "borrow"] as LendingAction[]).map(
              (value) => (
                <SelectItem value={value} key={value}>
                  <div className="flex items-center gap-1">
                    <p className="text-sm">{titleCase(value)}</p>
                  </div>
                </SelectItem>
              ),
            )}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select
        value={poolType}
        onValueChange={(v) => setPoolType(v as AcceptedHealthFactor)}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {["aave_v3"].map((value) => (
              <SelectItem value={value} key={value}>
                <div className="flex items-center gap-1">
                  {(() => {
                    switch (value) {
                      case "aave_v3":
                        return (
                          <>
                            <AaveIcon />
                            <p className="text-sm">Aave V3</p>
                          </>
                        );
                      default:
                        return <p>Unexpected</p>;
                    }
                  })()}
                </div>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <InputCard
        maxValue={maxAmount?.toString()}
        title={undefined}
        tokenFilter={filterTokens}
        type="input"
        typeToSync="input"
        unit="absolute"
        onChangeUnit={() => {}}
        chainId={chainId ?? ChainId.ETH_MAINNET}
        onChangeAsset={setToken}
        calculateNewSwapData={(e) => setAmount(e ? BigInt(e) : undefined)}
        value={amount?.toString()}
        enabledUnits={["absolute"]}
        selectedAsset={token}
      />
      <div className="mt-4 flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={onDelete}
          size="sm"
          type="button"
          variant="destructive"
          disabled={disabled}
        >
          <TrashIcon className="h-4 w-4" />
          <span>Delete</span>
        </Button>
        <Button
          className="gap-2"
          disabled={disableSaving || disabled}
          onClick={handleSave}
          size="sm"
          type="button"
        >
          <CheckIcon className="h-4 w-4" />
          <span>Save</span>
        </Button>
      </div>
    </div>
  );
};
