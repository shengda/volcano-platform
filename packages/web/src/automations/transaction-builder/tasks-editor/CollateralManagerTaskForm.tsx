import { TokensSelect } from "../../../components/TokensSelect";
import { Button } from "../../../components/ui/Button";
import { InputWithLabel } from "../../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { cn } from "../../../lib/utils";
import { AaveIcon } from "../../../ui/assets/AaveIcon";
import { CurveIcon } from "../../../ui/assets/CurveIcon";
import { UniswapIcon } from "../../../ui/assets/UniswapIcon";
import { titleCase } from "../../../utils";
import { getCurvePoolTokens } from "../../../utils/curvePoolAddress";
import {
  CollateralManagerData,
  AdjustHealthFactorOption,
  CollatPool,
  HF_OPTION_TO_CLEAN,
} from "./tasks.types";
import { SupportedCollateralManagerProtocols } from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { HealthFactorActOn } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { CheckIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import React, { Dispatch, SetStateAction, useMemo, useState } from "react";

type Props = {
  value?: CollateralManagerData;
  onChange?: (value: CollateralManagerData) => void;
  onDelete?: () => void;
  chainId: ChainId;
};

type RawCollatPool = Omit<CollatPool, "poolAddress"> & {
  poolAddress: string | undefined; // let it be a string here so they can slowly add it in without it being a valid address
};

const PULL_POSITION_TEXT = "Pull positions from pool to finance collateral";
const SEND_EXCESS_COLLATERAL_TEXT =
  "Send excess collateral to yield generating strategies";

export const ProtocolSelect = ({
  selectedProtocol,
  setSelectedProtocol,
}: {
  selectedProtocol: SupportedCollateralManagerProtocols;
  setSelectedProtocol: (value: SupportedCollateralManagerProtocols) => void;
}) => {
  return (
    <Select
      value={selectedProtocol}
      onValueChange={(v) =>
        setSelectedProtocol(v as SupportedCollateralManagerProtocols)
      }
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
  );
};

const PoolSelect = ({
  selectedOption,
  setSelectedOption,
}: {
  selectedOption: CollatPool["type"] | undefined;
  setSelectedOption: (value: CollatPool["type"]) => void;
}) => {
  return (
    <Select
      value={selectedOption}
      onValueChange={(v) => setSelectedOption(v as CollatPool["type"])}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select protocol" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {(["curve", "uniswap"] satisfies CollatPool["type"][]).map(
            (value) => (
              // Adjust borrow not yet supported
              <SelectItem
                value={value}
                key={value}
                disabled={value !== "curve"}
              >
                <div className="flex items-center gap-1">
                  {(() => {
                    switch (value) {
                      case "curve":
                        return <CurveIcon />;
                      case "uniswap":
                        return <UniswapIcon />;
                    }
                  })()}
                  <p className="text-sm">
                    {titleCase(value)}
                    {value !== "curve" && " (coming soon)"}
                  </p>
                </div>
              </SelectItem>
            ),
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

const PoolToggleAndSelect = ({
  pool,
  otherPool,
  setPool,
  setOtherPool,
  text,
}: {
  pool: RawCollatPool | undefined;
  otherPool: RawCollatPool | undefined;
  setPool: Dispatch<SetStateAction<RawCollatPool | undefined>>;
  setOtherPool: Dispatch<SetStateAction<RawCollatPool | undefined>>;
  text: typeof PULL_POSITION_TEXT | typeof SEND_EXCESS_COLLATERAL_TEXT;
}) => {
  if (pool) {
    const invalidAddress = pool.poolAddress?.length
      ? !Address.ofString(pool.poolAddress)
        ? "Invalid address"
        : undefined
      : undefined;
    return (
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted">{text}</p>
        <div className="flex w-full flex-row items-center gap-1">
          <div className="basis-1/3">
            <PoolSelect
              selectedOption={pool.type}
              setSelectedOption={(newType) =>
                setPool((prev) =>
                  newType && prev ? { ...prev, type: newType } : undefined,
                )
              }
            />
          </div>
          <div className="basis-2/3">
            <InputWithLabel
              value={pool.poolAddress}
              onChange={(e) => {
                setPool((prev) =>
                  prev ? { ...prev, poolAddress: e.target.value } : undefined,
                );
                // keep the two addresses in sync for now
                setOtherPool((prev) =>
                  prev ? { ...prev, poolAddress: e.target.value } : undefined,
                );
              }}
              label={pool.poolAddress?.length ? "Pool address" : ""}
              placeholder="Pool address"
              className={cn(
                "w-full text-sm",
                invalidAddress && "border border-red-500",
              )}
            />
          </div>

          <Button
            className="gap-2"
            onClick={() => setPool(undefined)}
            size="sm"
            type="button"
            variant="destructive"
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full items-center justify-between">
      <p className="text-xs text-muted">{text}</p>
      <Button
        onClick={() =>
          setPool({ type: "curve", poolAddress: otherPool?.poolAddress })
        }
        size="custom"
        variant="outline"
        className="bg-inherit px-2 py-1"
      >
        Add pool
      </Button>
    </div>
  );
};

const CollatOptionSelect = ({
  selectedOption,
  setSelectedOption,
  type,
}: {
  selectedOption: AdjustHealthFactorOption;
  setSelectedOption: (value: AdjustHealthFactorOption) => void;
  type: HealthFactorActOn;
}) => {
  return (
    <Select
      value={selectedOption}
      onValueChange={(v) => setSelectedOption(v as AdjustHealthFactorOption)}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select protocol" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {(
            [
              "adjustCollat",
              "adjustBorrow",
              "maintain",
            ] satisfies AdjustHealthFactorOption[]
          ).map((value) => (
            // Adjust borrow not yet supported
            <SelectItem
              value={value}
              key={value}
              disabled={!HF_OPTION_TO_CLEAN[type]?.[value]}
            >
              <div className="flex items-center gap-1">
                <p className="text-sm">
                  {HF_OPTION_TO_CLEAN[type]?.[value] ?? "Coming soon"}
                </p>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export const CollateralManagerTaskForm: React.FC<Props> = ({
  value,
  onChange,
  onDelete,
  chainId,
}) => {
  const [selectedProtocol, setSelectedProtocol] =
    useState<SupportedCollateralManagerProtocols>(value?.protocol ?? "aave_v3");
  const [healthFactor, setHealthFactor] = useState<number>(
    value?.targetHealthFactor ?? 2,
  );
  const [collateralToken, setCollateralToken] = useState<
    TokenBasicInfo | undefined
  >(value?.collateralToken ?? undefined);
  const [debtToken, setDebtToken] = useState<TokenBasicInfo | undefined>(
    value?.debtToken ?? undefined,
  );
  const [overCollatOption, setOverCollatOption] =
    useState<AdjustHealthFactorOption>(
      value?.overCollatOption ?? "adjustCollat",
    );
  const [underCollatOption, setUnderCollatOption] =
    useState<AdjustHealthFactorOption>(
      value?.underCollatOption ?? "adjustCollat",
    );
  const [underCollatPool, setUnderCollatPool] = useState<
    RawCollatPool | undefined
  >(value?.underCollatPool ?? undefined);
  const [overCollatPool, setOverCollatPool] = useState<
    RawCollatPool | undefined
  >(value?.overCollatPool ?? undefined);

  const { data: acceptableTokens, isLoading } = useQuery({
    queryKey: [underCollatPool?.poolAddress, overCollatPool?.poolAddress],
    queryFn: async () => {
      if (!underCollatPool && !overCollatPool) {
        return null; // all allowed
      }
      const poolAddresses = [underCollatPool, overCollatPool]
        .filter(
          (pool) =>
            pool?.type === "curve" && Address.ofString(pool.poolAddress ?? ""),
        )
        .map((pool) => Address.ofStringOrThrow(pool!.poolAddress!));
      return getCurvePoolTokens({ poolAddresses, chainId });
    },
  });

  const { disabled, handleSave } = useMemo(() => {
    if (
      overCollatOption !== "adjustCollat" ||
      underCollatOption !== "adjustCollat"
    ) {
      return { disabled: true, handleSave: undefined };
    }

    if (!collateralToken) {
      return { disabled: true, handleSave: undefined };
    }

    const underCollatPoolAddy = underCollatPool?.poolAddress
      ? Address.ofString(underCollatPool.poolAddress)
      : null;
    const overCollatPoolAddy = overCollatPool?.poolAddress
      ? Address.ofString(overCollatPool.poolAddress)
      : null;
    // if undefined that means it was not empty but an invalid address
    if (overCollatPoolAddy === undefined || underCollatPoolAddy === undefined) {
      return { disabled: true, handleSave: undefined };
    }

    const cleanUnderCollatPool: CollatPool | undefined =
      underCollatPoolAddy && underCollatPool
        ? {
            ...underCollatPool,
            poolAddress: underCollatPoolAddy,
          }
        : undefined;
    const cleanOverCollatPool: CollatPool | undefined =
      overCollatPoolAddy && overCollatPool
        ? {
            ...overCollatPool,
            poolAddress: overCollatPoolAddy,
          }
        : undefined;

    return {
      disabled: false,
      handleSave: () =>
        onChange?.({
          protocol: selectedProtocol,
          targetHealthFactor: healthFactor,
          collateralToken,
          debtToken,
          overCollatOption,
          underCollatOption,
          overCollatPool: cleanOverCollatPool,
          underCollatPool: cleanUnderCollatPool,
        }),
    };
  }, [
    collateralToken,
    debtToken,
    healthFactor,
    onChange,
    overCollatOption,
    overCollatPool,
    selectedProtocol,
    underCollatOption,
    underCollatPool,
  ]);

  return (
    <div className="flex flex-col gap-1">
      <div>
        <p className="mb-1 text-xs text-muted">Protocol</p>
        <ProtocolSelect
          selectedProtocol={selectedProtocol}
          setSelectedProtocol={setSelectedProtocol}
        />
      </div>
      <InputWithLabel
        value={healthFactor}
        onChange={(e) => setHealthFactor(Number(e.target.value))}
        onKeyDown={(e) => {
          e.key === "Enter" && e.preventDefault();
        }}
        className="min-w-0 shrink border-primary"
        min={0}
        type="number"
        label="Target health factor"
      />
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <p className="my-1 w-full text-center text-sm">
            When under-collateralized
          </p>
          <CollatOptionSelect
            type="undercollat"
            selectedOption={underCollatOption}
            setSelectedOption={setUnderCollatOption}
          />

          <PoolToggleAndSelect
            pool={underCollatPool}
            otherPool={overCollatPool}
            setPool={setUnderCollatPool}
            setOtherPool={setOverCollatPool}
            text={PULL_POSITION_TEXT}
          />
        </div>
        <div className="flex flex-col gap-1">
          <p className="my-1 w-full text-center text-sm">
            When over-collateralized
          </p>
          <CollatOptionSelect
            type="overcollat"
            selectedOption={overCollatOption}
            setSelectedOption={setOverCollatOption}
          />
          <PoolToggleAndSelect
            pool={overCollatPool}
            otherPool={underCollatPool}
            setPool={setOverCollatPool}
            setOtherPool={setUnderCollatPool}
            text={SEND_EXCESS_COLLATERAL_TEXT}
          />
        </div>
        {[underCollatOption, overCollatOption].includes("adjustCollat") && (
          <div>
            <p className="mb-1 text-xs text-muted">Collateral Token</p>
            <TokensSelect
              value={collateralToken}
              onChange={setCollateralToken}
              chainId={chainId}
              label="Select token"
              disabled={isLoading}
              filter={(token) => {
                if (acceptableTokens === null) {
                  return true;
                }
                return !!acceptableTokens?.includes(
                  Address.ofStringOrThrow(token.address),
                );
              }}
              placeholder="Select token"
            />
          </div>
        )}
      </div>
      {[underCollatOption, overCollatOption].includes("adjustBorrow") && (
        <div>
          <p className="mb-1 text-xs text-muted">Debt Token</p>
          <TokensSelect
            value={debtToken}
            onChange={setDebtToken}
            chainId={chainId}
            label="Select token"
            placeholder="Select token"
            disabled={isLoading}
            filter={(token) => {
              if (token.address === collateralToken?.address) {
                return false;
              }
              if (acceptableTokens === null) {
                return true;
              }
              return !!acceptableTokens?.includes(
                Address.ofStringOrThrow(token.address),
              );
            }}
          />
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={onDelete}
          size="sm"
          type="button"
          variant="destructive"
        >
          <TrashIcon className="h-4 w-4" />
          <span>Delete</span>
        </Button>
        <Button
          className="gap-2"
          disabled={disabled}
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
