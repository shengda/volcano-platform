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
import { useUniswapPairAddress } from "../../../hooks/web3/useUniswapPairAddress";
import { getUniswapV2PoolAddress } from "../../../hooks/web3/useUniswapPoolAddress";
import { InputText } from "../../../ui";
import { CurveIcon } from "../../../ui/assets/CurveIcon";
import { UniswapIcon } from "../../../ui/assets/UniswapIcon";
import { Tooltip } from "../../../ui/components/Tooltip";
import { getCurvePoolTokens } from "../../../utils/curvePoolAddress";
import { DurationEditor } from "../DurationEditor";
import { Switch } from "./../../../components/ui/Switch";
import {
  DepegMonitorConfig,
  RemovePositionData,
  RemovePositionType,
  SupportedRemovePositionProtocols,
} from "./tasks.types";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import { noop } from "lodash";
import React, { useMemo, useState } from "react";

const DEFAULT_INTERVAL_IN_MS = 1 * 60 * 1000; // every 1 mins by default for if you go single exec and secrets not set

type Props = {
  value?: RemovePositionData;
  onDelete?: () => void;
  chainId: ChainId;
  onChange?: (value: RemovePositionData) => void;
};

const TWAPSettings = ({
  maxExecutions,
  setMaxExecutions,
  intervalInMs,
  setIntervalInMs,
}: {
  maxExecutions: number;
  setMaxExecutions: React.Dispatch<React.SetStateAction<number>>;
  intervalInMs: number;
  setIntervalInMs: React.Dispatch<React.SetStateAction<number>>;
}) => {
  return (
    <>
      <div className="flex w-full items-center justify-end gap-2">
        <p className="text-sm font-medium">TWAP</p>
        <Switch
          checked={maxExecutions > 1}
          onCheckedChange={(nowChecked) => {
            if (nowChecked) {
              setMaxExecutions(2);
            } else {
              // reset to default, so if you have a bad state, it resets to a good state so it doesnt block saving the task
              setIntervalInMs(DEFAULT_INTERVAL_IN_MS);
              setMaxExecutions(1);
            }
          }}
        />
      </div>
      {maxExecutions > 1 && (
        <div className="flex items-center gap-1">
          <div className="basis-0">
            <InputText
              value={maxExecutions}
              onChange={(e) => {
                if (isNaN(Number(e.target.value))) {
                  setMaxExecutions(0);
                } else {
                  if (Number(e.target.value) <= 1) {
                    // reset to default, so if you have a bad state, it resets to a good state so it doesnt block saving the task
                    setIntervalInMs(DEFAULT_INTERVAL_IN_MS);
                  }
                  setMaxExecutions(Number(e.target.value));
                }
              }}
              type="number"
              min={1}
              placeholder="Executions"
            />
          </div>
          <p className="px-2 text-sm">every</p>
          <DurationEditor
            durationInMs={intervalInMs}
            onUpdateDuration={setIntervalInMs}
            hideInvalidIntervalError
          />
        </div>
      )}
    </>
  );
};

const DepegSettings = ({
  depegConfigs,
  setDepegConfigs,
}: {
  depegConfigs: DepegMonitorConfig[];
  setDepegConfigs: React.Dispatch<React.SetStateAction<DepegMonitorConfig[]>>;
}) => {
  const currMaxPercentage = useMemo(() => {
    return depegConfigs.reduce((acc, curr) => {
      return Math.max(acc, curr.percentageDepeg ?? 0);
    }, 0);
  }, [depegConfigs]);
  const removePercentageForMaxDepeg = useMemo(() => {
    return depegConfigs.reduce((acc, curr) => {
      return Math.max(acc, curr.swapPercentage ?? 0);
    }, 25);
  }, [depegConfigs]);

  const onAddDepegSetting = () => {
    setDepegConfigs([
      ...depegConfigs,
      {
        percentageDepeg: currMaxPercentage + 1,
        swapPercentage: removePercentageForMaxDepeg,
      },
    ]);
  };

  const totalPercentageToRemove = depegConfigs.reduce(
    (acc, curr) => acc + (curr.swapPercentage ?? 0),
    0,
  );

  return (
    <>
      <div className="flex w-full items-center justify-between">
        <p className="py-2 text-sm font-medium">Depeg settings</p>
      </div>
      {depegConfigs.map((setting, index) => (
        <div className="flex items-center justify-between gap-1" key={index}>
          <InputWithLabel
            value={setting.percentageDepeg ?? ""}
            onChange={(e) => {
              const newSettings = [...depegConfigs];
              const numberVal = Number(e.target.value);
              newSettings[index]!.percentageDepeg = isNaN(numberVal)
                ? undefined
                : Math.floor(numberVal);
              setDepegConfigs(newSettings);
            }}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            className="min-w-0 shrink border-primary"
            min={0}
            max={100}
            label="Depeg"
            suffix="%"
          />
          <p className="min-w-[185px] px-2 text-center text-sm">
            remove and swap {index > 0 ? "another" : ""}
          </p>
          <InputWithLabel
            value={setting.swapPercentage ?? ""}
            onChange={(e) => {
              const newSettings = [...depegConfigs];
              const numberVal = Number(e.target.value);
              newSettings[index]!.swapPercentage = isNaN(numberVal)
                ? undefined
                : Math.floor(numberVal);
              setDepegConfigs(newSettings);
            }}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            className="min-w-0 shrink border-primary"
            min={0}
            max={100}
            label="Remove and swap"
            suffix="%"
          />
          <Button
            className="gap-2"
            onClick={() => {
              setDepegConfigs((prev) => prev.filter((_, i) => i !== index));
            }}
            size="sm"
            type="button"
            variant="destructive"
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      ))}
      {totalPercentageToRemove < 100 && (
        <Button onClick={onAddDepegSetting} size="sm" type="button">
          <span>Add</span>
        </Button>
      )}
    </>
  );
};

const ProtocolSelect = ({
  selectedProtocol,
  setSelectedProtocol,
}: {
  selectedProtocol: SupportedRemovePositionProtocols;
  setSelectedProtocol: (value: SupportedRemovePositionProtocols) => void;
}) => {
  return (
    <Select
      value={selectedProtocol}
      onValueChange={(v) =>
        setSelectedProtocol(v as SupportedRemovePositionProtocols)
      }
    >
      <SelectTrigger>
        <SelectValue placeholder="Select protocol" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {["Uniswap", "Curve"].map((value) => (
            <SelectItem value={value} key={value}>
              <div className="flex items-center gap-1">
                {(() => {
                  switch (value) {
                    case "Curve":
                      return (
                        <>
                          <CurveIcon />
                          <p className="text-sm">Curve</p>
                        </>
                      );
                    case "Uniswap":
                      return (
                        <>
                          <UniswapIcon />
                          <p className="text-sm">Uniswap</p>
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

const ActionTypeSelect = ({
  type,
  setType,
}: {
  type: RemovePositionType;
  setType: (value: RemovePositionType) => void;
}) => {
  return (
    <Select
      value={type}
      onValueChange={(v) => setType(v as RemovePositionType)}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select type" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {["simple", "hack", "depeg"].map((value) => (
            <SelectItem value={value} key={value}>
              <div className="flex items-center gap-1">
                {(() => {
                  switch (value) {
                    case "simple":
                      return <p className="text-sm">Remove</p>;
                    case "hack":
                      return <p className="text-sm">Remove + Swap</p>;
                    case "depeg":
                      return <p className="text-sm">Depeg</p>;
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

export const RemovePositionTaskForm: React.FC<Props> = ({
  value,
  onChange,
  onDelete,
  chainId,
}) => {
  const [selectedProtocol, setSelectedProtocol] =
    useState<SupportedRemovePositionProtocols>(value?.protocol ?? "Uniswap");

  const { token0, token1, isLoading } = useUniswapPairAddress(
    selectedProtocol === "Uniswap" && value?.poolAddress
      ? Address.ofStringOrThrow(value.poolAddress)
      : undefined,
    chainId,
  );

  if (isLoading) {
    return <div>Loading...</div>;
  }

  switch (selectedProtocol) {
    case "Uniswap":
      return (
        <RemovePositionTaskUniswap
          value={value}
          tokenA={token0}
          tokenB={token1}
          onChange={onChange}
          onDelete={onDelete}
          chainId={chainId}
          selectedProtocol={selectedProtocol}
          setSelectedProtocol={setSelectedProtocol}
        />
      );
    case "Curve":
      return (
        <RemovePositionTaskCurve
          value={value}
          onChange={onChange}
          onDelete={onDelete}
          chainId={chainId}
          selectedProtocol={selectedProtocol}
          setSelectedProtocol={setSelectedProtocol}
        />
      );
    default:
      return <></>;
  }
};

const SharedRemovePositionPortion = ({
  type,
  setType,
  percentageRemoval,
  setPercentageRemoval,
  tokenToLiquidate,
  setTokenToLiquidate,
  tokenToConvertInto,
  setTokenToConvertInto,
  depegConfigs,
  setDepegConfigs,
  maxExecutions,
  setMaxExecutions,
  intervalInMs,
  setIntervalInMs,
  chainId,
  disabled,
  onDelete,
  handleSave,
  filterInputToken,
  tooltipMsg,
}: {
  type: RemovePositionType;
  setType: (value: RemovePositionType) => void;
  percentageRemoval: number;
  setPercentageRemoval: (value: number) => void;
  tokenToLiquidate: TokenBasicInfo | undefined;
  setTokenToLiquidate: (value: TokenBasicInfo | undefined) => void;
  tokenToConvertInto: TokenBasicInfo | undefined;
  setTokenToConvertInto: (value: TokenBasicInfo | undefined) => void;
  depegConfigs: DepegMonitorConfig[];
  setDepegConfigs: React.Dispatch<React.SetStateAction<DepegMonitorConfig[]>>;
  maxExecutions: number;
  setMaxExecutions: React.Dispatch<React.SetStateAction<number>>;
  intervalInMs: number;
  setIntervalInMs: React.Dispatch<React.SetStateAction<number>>;
  chainId: ChainId;
  disabled: boolean;
  tooltipMsg?: string;
  onDelete: (() => void) | undefined;
  handleSave: () => void;
  filterInputToken?: (token: TokenBasicInfo) => boolean;
}) => {
  return (
    <>
      <div className="flex flex-row items-center gap-2">
        <ActionTypeSelect type={type} setType={setType} />
        {type !== "depeg" && (
          <InputWithLabel
            value={percentageRemoval}
            onChange={(e) => {
              const numberVal = Number(e.target.value);
              setPercentageRemoval(
                isNaN(numberVal) ? 100 : Math.floor(numberVal),
              );
            }}
            onKeyDown={(e) => {
              e.key === "Enter" && e.preventDefault();
            }}
            className="min-w-0 shrink border-primary"
            min={0}
            max={100}
            label="Percentage"
            suffix="%"
          />
        )}
      </div>
      {type !== "simple" && (
        <div className="flex flex-row items-center gap-2">
          <TokensSelect
            value={tokenToLiquidate}
            onChange={setTokenToLiquidate}
            chainId={chainId}
            filter={(token) =>
              token.address !== tokenToConvertInto?.address &&
              (filterInputToken ? filterInputToken(token) : true)
            }
            label="Token to sell"
            placeholder="Token to sell"
          />
          <ArrowRightIcon className="h-8 w-8" />
          <p className="text-sm">Into</p>
          <ArrowRightIcon className="h-8 w-8" />
          <TokensSelect
            value={tokenToConvertInto}
            onChange={setTokenToConvertInto}
            chainId={chainId}
            filter={(token) => token.address !== tokenToLiquidate?.address}
            label="Token to buy"
            placeholder="Token to buy"
          />
        </div>
      )}
      {type === "depeg" && (
        <DepegSettings
          depegConfigs={depegConfigs}
          setDepegConfigs={setDepegConfigs}
        />
      )}
      {type !== "simple" && (
        <TWAPSettings
          maxExecutions={maxExecutions}
          intervalInMs={intervalInMs}
          setMaxExecutions={setMaxExecutions}
          setIntervalInMs={setIntervalInMs}
        />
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
        <Tooltip title={tooltipMsg}>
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
        </Tooltip>
      </div>
    </>
  );
};

const RemovePositionTaskCurve = ({
  value,
  onChange,
  onDelete,
  chainId,
  selectedProtocol,
  setSelectedProtocol,
}: Props & {
  selectedProtocol: SupportedRemovePositionProtocols;
  setSelectedProtocol: (value: SupportedRemovePositionProtocols) => void;
}) => {
  const [poolAddress, setPoolAddress] = useState<string>(
    value?.poolAddress ?? "",
  );

  const { data: acceptableTokens, isLoading } = useQuery({
    queryKey: [poolAddress],
    queryFn: async () => {
      if (!poolAddress || !Address.ofString(poolAddress)) {
        return null; // all allowed
      }

      const tokens = await getCurvePoolTokens({
        poolAddresses: [Address.ofStringOrThrow(poolAddress)],
        chainId,
      });
      return tokens;
    },
  });

  const tokens = getNetworkByChainId(chainId)?.tokens.tokens;

  const initTokenToLiquidate = value?.tokenToLiquidate?.address
    ? tokens?.find(
        (token) => token.address === value?.tokenToLiquidate?.address,
      )
    : undefined;
  const initTokenToConvertInto = value?.tokenToConvertInto?.address
    ? tokens?.find(
        (token) => token.address === value?.tokenToConvertInto?.address,
      )
    : undefined;
  const [tokenToLiquidate, setTokenToLiquidate] = useState<
    TokenBasicInfo | undefined
  >(initTokenToLiquidate);
  const [tokenToConvertInto, setTokenToConvertInto] = useState<
    TokenBasicInfo | undefined
  >(initTokenToConvertInto);

  const [percentageRemoval, setPercentageRemoval] = useState<number>(
    value?.percentageRemoval ?? 100,
  );

  const [type, setType] = useState<RemovePositionType>(value?.type ?? "simple");
  const [maxExecutions, setMaxExecutions] = useState<number>(
    value?.twapSettings?.executions ?? 1,
  );
  const [intervalInMs, setIntervalInMs] = useState<number>(
    value?.twapSettings?.intervalInMs ?? DEFAULT_INTERVAL_IN_MS,
  ); // 30 mins
  const [depegConfigs, setDepegConfigs] = useState<DepegMonitorConfig[]>(
    value?.depegConfigs ?? [
      {
        percentageDepeg: 1,
        swapPercentage: 25,
      },
    ],
  );

  // simple case only requires pool address
  const { disabled, tooltipMsg, handleSave } = useMemo(() => {
    if (type === "simple" && !poolAddress) {
      return {
        disabled: true,
        handleSave: noop,
        tooltipMsg: "Pool address is required",
      };
    }

    const twapSettings = {
      executions: maxExecutions,
      intervalInMs,
    };

    if (type === "simple") {
      if (percentageRemoval <= 0 || percentageRemoval > 100) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg:
            "Percentage must be greater than 0 and less than or equal to 100",
        };
      }
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            protocol: selectedProtocol,
            type,
            percentageRemoval,
            poolAddress: Address.ofStringOrThrow(poolAddress),
            tokenToLiquidate: undefined,
            tokenToConvertInto: undefined,
            twapSettings: undefined,
          }),
      };
    }

    if (!tokenToLiquidate || !tokenToConvertInto) {
      return {
        disabled: true,
        handleSave: noop,
        tooltipMsg: "Buy and sell tokens are required",
      };
    }

    if (type === "hack") {
      if (percentageRemoval <= 0 || percentageRemoval > 100) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg:
            "Percentage must be greater than 0 and less than or equal to 100",
        };
      }
      if (twapSettings.executions <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Please enter a valid number of executions",
        };
      }
      if (twapSettings.intervalInMs <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Please enter a valid TWAP interval",
        };
      }
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            tokenToLiquidate,
            tokenToConvertInto,
            percentageRemoval,
            poolAddress: Address.ofStringOrThrow(poolAddress),
            protocol: selectedProtocol,
            type,
            twapSettings,
          }),
      };
    } else {
      if (depegConfigs.length === 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "At least one depeg config is required",
        };
      }
      if (twapSettings.executions <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Please enter a valid number of executions",
        };
      }
      if (twapSettings.intervalInMs <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Please enter a valid TWAP interval",
        };
      }
      if (
        depegConfigs.find(
          (c) => (c.percentageDepeg ?? 0) <= 0 || (c.swapPercentage ?? 0) <= 0,
        )
      ) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg:
            "Percentage depeg and swap percentage must be greater than 0",
        };
      }
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            tokenToLiquidate,
            tokenToConvertInto,
            percentageRemoval: undefined,
            poolAddress: Address.ofStringOrThrow(poolAddress),
            protocol: selectedProtocol,
            type,
            depegConfigs,
            twapSettings,
          }),
      };
    }
  }, [
    depegConfigs,
    intervalInMs,
    maxExecutions,
    onChange,
    percentageRemoval,
    poolAddress,
    selectedProtocol,
    tokenToConvertInto,
    tokenToLiquidate,
    type,
  ]);

  return (
    <div className="flex flex-col gap-1">
      <ProtocolSelect
        selectedProtocol={selectedProtocol}
        setSelectedProtocol={setSelectedProtocol}
      />

      <InputWithLabel
        className="text-sm"
        value={poolAddress}
        onChange={(e) => setPoolAddress(e.target.value)}
        label={poolAddress.length ? "Pool address" : ""}
        placeholder="Pool address"
        errorMessage={
          poolAddress.length
            ? !Address.ofString(poolAddress)
              ? "Invalid address"
              : undefined
            : undefined
        }
      />
      <SharedRemovePositionPortion
        type={type}
        setType={setType}
        filterInputToken={(token) =>
          !!acceptableTokens?.some((addy) => addy === token.address)
        }
        percentageRemoval={percentageRemoval}
        setPercentageRemoval={setPercentageRemoval}
        tokenToLiquidate={tokenToLiquidate}
        setTokenToLiquidate={setTokenToLiquidate}
        tokenToConvertInto={tokenToConvertInto}
        setTokenToConvertInto={setTokenToConvertInto}
        depegConfigs={depegConfigs}
        setDepegConfigs={setDepegConfigs}
        chainId={chainId}
        disabled={disabled || isLoading}
        tooltipMsg={tooltipMsg}
        onDelete={onDelete}
        maxExecutions={maxExecutions}
        setMaxExecutions={setMaxExecutions}
        intervalInMs={intervalInMs}
        setIntervalInMs={setIntervalInMs}
        handleSave={handleSave}
      />
    </div>
  );
};

const RemovePositionTaskUniswap = ({
  value,
  tokenA: initTokenA,
  tokenB: initTokenB,
  onChange,
  onDelete,
  chainId,
  selectedProtocol,
  setSelectedProtocol,
}: Props & {
  tokenA: TokenBasicInfo | undefined;
  tokenB: TokenBasicInfo | undefined;
  selectedProtocol: SupportedRemovePositionProtocols;
  setSelectedProtocol: (value: SupportedRemovePositionProtocols) => void;
}) => {
  const [poolAddress, setPoolAddress] = useState<string>(
    value?.poolAddress ?? "",
  );
  const tokens = getNetworkByChainId(chainId)?.tokens.tokens;

  const initTokenToLiquidate = value?.tokenToLiquidate?.address
    ? tokens?.find(
        (token) => token.address === value?.tokenToLiquidate?.address,
      )
    : undefined;
  const initTokenToConvertInto = value?.tokenToConvertInto?.address
    ? tokens?.find(
        (token) => token.address === value?.tokenToConvertInto?.address,
      )
    : undefined;
  const [tokenA, setTokenA] = useState<TokenBasicInfo | undefined>(initTokenA);
  const [tokenB, setTokenB] = useState<TokenBasicInfo | undefined>(initTokenB);
  const [tokenToLiquidate, setTokenToLiquidate] = useState<
    TokenBasicInfo | undefined
  >(initTokenToLiquidate);
  const [tokenToConvertInto, setTokenToConvertInto] = useState<
    TokenBasicInfo | undefined
  >(initTokenToConvertInto);

  const [type, setType] = useState<RemovePositionType>(value?.type ?? "simple");
  const [maxExecutions, setMaxExecutions] = useState<number>(
    value?.twapSettings?.executions ?? 1,
  );
  const [intervalInMs, setIntervalInMs] = useState<number>(
    value?.twapSettings?.intervalInMs ?? 1 * 60 * 1000, // every 1 mins by default for if you go single exec and secrets not set
  ); // 30 mins
  const [depegConfigs, setDepegConfigs] = useState<DepegMonitorConfig[]>(
    value?.depegConfigs ?? [
      {
        percentageDepeg: 1,
        swapPercentage: 25,
      },
    ],
  );

  const [percentageRemoval, setPercentageRemoval] = useState<number>(
    value?.percentageRemoval ?? 100,
  );

  const { disabled, tooltipMsg, handleSave } = useMemo(() => {
    const twapSettings = {
      executions: maxExecutions,
      intervalInMs,
    };

    if (!poolAddress) {
      return {
        disabled: true,
        handleSave: noop,
        tooltipMsg: "Please enter valid tokens for your liquidity pool",
      };
    }
    if (percentageRemoval <= 0 || percentageRemoval > 100) {
      return {
        disabled: true,
        handleSave: noop,
        tooltipMsg:
          "Percentage must be greater than 0 and less than or equal to 100",
      };
    }
    if (type === "simple") {
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            poolAddress: Address.ofStringOrThrow(poolAddress),
            protocol: selectedProtocol,
            type,
            percentageRemoval,
            tokenToLiquidate: undefined,
            tokenToConvertInto: undefined,
            twapSettings: undefined,
          }),
      };
    }
    if (!tokenToLiquidate || !tokenToConvertInto) {
      return {
        disabled: true,
        handleSave: noop,
        tooltipMsg: "Buy and sell tokens are required",
      };
    }
    if (type === "hack") {
      if (twapSettings.intervalInMs <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Please enter a valid TWAP interval",
        };
      }
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            tokenToLiquidate,
            tokenToConvertInto,
            percentageRemoval,
            poolAddress: Address.ofStringOrThrow(poolAddress),
            protocol: "Uniswap",
            type,
            twapSettings,
          }),
      };
    } else {
      if (!tokenToLiquidate || !tokenToConvertInto || !poolAddress) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Buy and sell tokens and pool address are required",
        };
      }
      if (depegConfigs.length === 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "At least one depeg config is required",
        };
      }
      if (twapSettings.executions <= 0 || twapSettings.intervalInMs <= 0) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg: "Interval must be greater than 0",
        };
      }
      if (
        depegConfigs.find(
          (c) => (c.percentageDepeg ?? 0) <= 0 || (c.swapPercentage ?? 0) <= 0,
        )
      ) {
        return {
          disabled: true,
          handleSave: noop,
          tooltipMsg:
            "Percentage depeg and swap percentage must be greater than 0",
        };
      }
      return {
        disabled: false,
        handleSave: () =>
          onChange?.({
            tokenToLiquidate,
            tokenToConvertInto,
            percentageRemoval: undefined,
            poolAddress: Address.ofStringOrThrow(poolAddress),
            protocol: "Uniswap",
            type,
            depegConfigs,
            twapSettings,
          }),
      };
    }
  }, [
    depegConfigs,
    intervalInMs,
    maxExecutions,
    onChange,
    percentageRemoval,
    poolAddress,
    selectedProtocol,
    tokenToConvertInto,
    tokenToLiquidate,
    type,
  ]);

  return (
    <div className="flex flex-col gap-1">
      <ProtocolSelect
        selectedProtocol={selectedProtocol}
        setSelectedProtocol={setSelectedProtocol}
      />

      <div className="flex items-center gap-2">
        <TokensSelect
          value={tokenA}
          onChange={async (newToken) => {
            setTokenA(newToken);
            if (newToken && tokenB) {
              const poolAddress = await getUniswapV2PoolAddress({
                chainId: Number(chainId),
                tokenA: Address.ofStringOrThrow(newToken.address),
                tokenB: Address.ofStringOrThrow(tokenB.address),
              });
              setPoolAddress(poolAddress);
            }
          }}
          filter={(token) => token.address !== tokenB?.address}
          chainId={chainId}
          label="Token A"
          placeholder="Token A"
        />
        <ArrowLeftIcon className="h-8 w-8" />
        <p className="text-sm">Pool</p>
        <ArrowRightIcon className="h-8 w-8" />
        <TokensSelect
          value={tokenB}
          onChange={async (newToken) => {
            setTokenB(newToken);
            if (newToken && tokenA) {
              const poolAddress = await getUniswapV2PoolAddress({
                chainId: Number(chainId),
                tokenA: Address.ofStringOrThrow(tokenA.address),
                tokenB: Address.ofStringOrThrow(newToken.address),
              });
              setPoolAddress(poolAddress);
            }
          }}
          filter={(token) => token.address !== tokenA?.address}
          chainId={chainId}
          label="Token B"
          placeholder="Token B"
        />
      </div>
      {poolAddress === Address.ZERO && (
        <p className="text-sm text-error">
          No pool found for the selected tokens.
        </p>
      )}
      <SharedRemovePositionPortion
        type={type}
        setType={setType}
        filterInputToken={(token) =>
          [tokenA?.address, tokenB?.address].includes(token.address)
        }
        percentageRemoval={percentageRemoval}
        setPercentageRemoval={setPercentageRemoval}
        tokenToLiquidate={tokenToLiquidate}
        setTokenToLiquidate={setTokenToLiquidate}
        tokenToConvertInto={tokenToConvertInto}
        setTokenToConvertInto={setTokenToConvertInto}
        depegConfigs={depegConfigs}
        setDepegConfigs={setDepegConfigs}
        maxExecutions={maxExecutions}
        setMaxExecutions={setMaxExecutions}
        intervalInMs={intervalInMs}
        setIntervalInMs={setIntervalInMs}
        chainId={chainId}
        disabled={disabled}
        tooltipMsg={tooltipMsg}
        onDelete={onDelete}
        handleSave={handleSave}
      />
    </div>
  );
};
