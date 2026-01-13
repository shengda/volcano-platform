import { TokenPairAmountInput } from "../../../components/TokenPairAmountInput";
import { TokensSelect } from "../../../components/TokensSelect";
import { Button } from "../../../components/ui/Button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select";
import { usePairAddressByTokens } from "../../../transactions/hooks/swaps/usePairAddressByTokens";
import { UniswapIcon } from "../../../ui/assets/UniswapIcon";
import { formatTokenUnits } from "../../../utils/assets";
import { DraggablePreviewCard } from "../DraggablePreviewCard";
import { PreviewCard } from "../PreviewCard";
import { TriggerTypeSelect } from "./TriggerTypeSelect";
import { SupportedTriggerType, triggerConditions } from "./triggers.types";
import { getContractAddress, NULL_ADDRESS } from "@fountain/protocol-sdk";
import {
  ECOIN_ADDY_BASE,
  GCOIN_ADDY_BASE,
} from "@fountain/protocol-sdk/src/assets/BASE_MAINNET";
import {
  ECOIN_ADDY_SEPOLIA,
  GCOIN_ADDY_SEPOLIA,
} from "@fountain/protocol-sdk/src/assets/ETH_SEPOLIA";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import {
  Condition,
  OraclePriceResolver,
} from "@fountain/protocol-sdk/src/automations";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowsUpDownIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/16/solid";
import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
import { FC, useMemo, useState } from "react";
import { encodeAbiParameters } from "viem";

type Props = Readonly<{
  draggable?: boolean;
  id: string;
  index: number;
  parentId: string;
  chainId: ChainId | undefined;
  value?: OraclePriceResolver;
  onChange?: (id: string, value: OraclePriceResolver) => void;
  onDelete?: (id: string) => void;
  viewOnly?: boolean;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onChangeTriggerType?: (id: string, value: SupportedTriggerType) => void;
}>;

export const OraclePriceTriggerEditor: FC<Props> = ({
  id,
  index,
  parentId,
  draggable,
  chainId,
  value,
  onChange,
  onDelete,
  onMoveUp,
  viewOnly,
  onMoveDown,
  onChangeTriggerType,
}) => {
  const [editing, setEditing] = useState(!value); // default to editing if no value is provided
  const [amount, setAmount] = useState(value?.threshold);

  const [condition, setCondition] = useState<Condition>("GreaterThan");

  const { tokens } = useMemo(() => {
    if (!chainId) {
      return { tokens: undefined };
    }

    const fetchedNetwork = getNetworkByChainId(chainId);
    const fetchedTokens = fetchedNetwork?.tokens.tokens
      ? [...fetchedNetwork.tokens.tokens]
      : undefined;

    return { tokens: fetchedTokens };
  }, [chainId]);

  const prefilledInputToken = useMemo(() => {
    if (viewOnly && value?.inputToken) {
      return tokens?.find(
        (token) => token.address === value.inputToken.toString(),
      );
    }
    return undefined;
  }, [tokens, value?.inputToken, viewOnly]);

  const prefilledOutputToken = useMemo(() => {
    if (viewOnly && value?.outputToken) {
      return tokens?.find(
        (token) => token.address === value.outputToken.toString(),
      );
    }
    return undefined;
  }, [tokens, value?.outputToken, viewOnly]);

  const [inputToken, setInputToken] = useState<TokenBasicInfo | undefined>(
    prefilledInputToken,
  );
  const [outputToken, setOutputToken] = useState<TokenBasicInfo | undefined>(
    prefilledOutputToken,
  );

  const { pairAddress } = usePairAddressByTokens(
    inputToken?.address && outputToken?.address && chainId !== undefined
      ? {
          tokenA: inputToken?.address as Address,
          tokenB: outputToken?.address as Address,
          chainId: Number(chainId),
        }
      : undefined,
    "sushiswap",
  );

  const { disabled, error, handleSave } = useMemo(() => {
    // TODO: support non uniswap v2 oracles
    const uniswapV2Oracle = chainId
      ? getContractAddress(chainId, "uniswapV2PriceOracle")
      : undefined;

    if (!amount || !outputToken || !inputToken) {
      return {
        disabled: true,
        error: "Please fill in all fields",
        handleSave: () => {},
      };
    } else if (!uniswapV2Oracle) {
      return {
        disabled: true,
        error: "Something went wrong, please try again later",
        handleSave: () => {},
      };
    } else if (!pairAddress) {
      return {
        disabled: true,
        error: "Invalid token pair",
        handleSave: () => {},
      };
    }

    return {
      disabled: false,
      handleSave: () => {
        setEditing(false);
        onChange?.(id, {
          threshold: amount,
          outputToken: Address.ofStringOrThrow(outputToken.address),
          condition: condition,
          inputToken: Address.ofStringOrThrow(inputToken.address),
          oracle: uniswapV2Oracle,
          additionalArgs: encodeAbiParameters(
            [{ type: "address" }],
            [pairAddress ?? NULL_ADDRESS],
          ),
        });
      },
    };
  }, [
    chainId,
    amount,
    outputToken,
    inputToken,
    pairAddress,
    onChange,
    id,
    condition,
  ]);

  const showPreview = useMemo(
    () => !editing && value !== undefined,
    [editing, value],
  );

  const previewContent = useMemo(() => {
    if (!value) return null;
    return (
      <PreviewCard
        viewOnly={viewOnly}
        onDelete={onDelete?.bind(null, id)}
        onEdit={() => setEditing(true)}
        header={
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-body">#{index + 1}</p>
            <div className="flex items-center gap-1 rounded-lg bg-success px-2 py-1 text-success">
              <CurrencyDollarIcon className="h-4 w-4" />
              <p className="text-xs font-medium">Price | </p>
              <UniswapIcon className="h-4 w-4" />
              <p className="fill-[#15803d] text-xs font-medium">Uniswap</p>
            </div>
          </div>
        }
      >
        <div className="flex items-center gap-1">
          <p className="text-sm text-body">
            Price is {triggerConditions[value.condition].message}{" "}
            <span className="font-semibold">
              {formatTokenUnits(value.threshold, outputToken?.decimals)}{" "}
              {outputToken?.symbol}/{inputToken?.symbol}
            </span>
          </p>
        </div>
      </PreviewCard>
    );
  }, [
    value,
    viewOnly,
    onDelete,
    id,
    index,
    outputToken?.decimals,
    inputToken?.symbol,
    outputToken?.symbol,
  ]);

  const tokenIsGoodOrEvilToken = (token: TokenBasicInfo) => {
    const tokenAddress = Address.ofString(token.address);

    if (typeof tokenAddress === "undefined") return false;

    if (chainId === ChainId.ETH_SEPOLIA) {
      return [GCOIN_ADDY_SEPOLIA, ECOIN_ADDY_SEPOLIA].includes(tokenAddress);
    } else if (chainId === ChainId.BASE_MAINNET) {
      return [GCOIN_ADDY_BASE, ECOIN_ADDY_BASE].includes(tokenAddress);
    }

    return false;
  };

  return (
    <DraggablePreviewCard
      id={id}
      index={index}
      dragType={parentId}
      showPreview={showPreview}
      draggable={draggable}
      previewContent={previewContent}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      className={
        !showPreview
          ? "grid w-full gap-3 rounded-xl border border-information bg-alert-information p-4"
          : "flex w-full rounded-xl border border-primary"
      }
    >
      <div className="grid w-full gap-2 border-b border-action-disabled pb-3">
        <TriggerTypeSelect
          onChange={(v) => onChangeTriggerType?.(id, v)}
          value="oracle_price"
          chainId={chainId}
        />
        <div className="relative flex items-center gap-5">
          <TokensSelect
            chainId={chainId}
            maxTokens={30}
            label="Asset to monitor"
            filter={(token) =>
              tokenIsGoodOrEvilToken(token) &&
              token.address !== outputToken?.address
            }
            onChange={setInputToken}
            value={inputToken}
          />
          <Button
            size="sm"
            icon={<ArrowsUpDownIcon className="h-3.5 w-3.5 rotate-90" />}
            type="button"
            onClick={() => {
              const oldInputToken = inputToken;
              setInputToken(outputToken);
              setOutputToken(oldInputToken);
            }}
            disabled={!inputToken || !outputToken}
            className="absolute left-1/2 z-10 h-7 w-7 -translate-x-1/2 transform rounded-full p-0"
          />
          <TokensSelect
            chainId={chainId}
            maxTokens={30}
            filter={(token) =>
              tokenIsGoodOrEvilToken(token) &&
              token.address !== inputToken?.address
            }
            label="Asset to monitor"
            onChange={setOutputToken}
            value={outputToken}
          />
        </div>
        <Select
          value={condition}
          onValueChange={(v) => setCondition(v as "LessThan" | "GreaterThan")}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Condition" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(triggerConditions).map(([value, { message }]) => (
                <SelectItem value={value} key={value}>
                  <p>Price is {message}</p>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <TokenPairAmountInput
          onChange={setAmount}
          value={amount}
          baseToken={outputToken}
          quoteToken={inputToken}
          label="Price"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          className="gap-2"
          onClick={() => onDelete?.(id)}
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
        {error && <p className="text-alert text-xs text-error">{error}</p>}
      </div>
    </DraggablePreviewCard>
  );
};
