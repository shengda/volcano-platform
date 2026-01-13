import { TokensSelect } from "../../components/TokensSelect";
import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { Input } from "../../components/ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { TimePeriod } from "../../gql/generated/graphql";
import { OrganizationSafeCompact } from "../../safes/hooks/useOrganizationSafesCompact";
import { Card, Divider } from "../../ui";
import { Tooltip } from "../../ui/components/Tooltip";
import {
  SwapLimitConditionType,
  SwapLimitRuleCondition,
  SwapLimitRuleType,
} from "../utils.policies";
import { TimePeriodEnum } from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import {
  ArrowDownIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { produce } from "immer";
import { useCallback, useState } from "react";

const SwapLimitCondition = ({
  condition,
  title,
  description,
  token,
  onChangeValue,
  onUnlimitedChange,
}: Readonly<{
  condition: SwapLimitRuleCondition;
  title: string;
  description: string;
  token: TokenBasicInfo | undefined;
  onChangeValue: (value: string) => void;
  onUnlimitedChange: () => void;
}>) => {
  return (
    <div className="mx-2 flex justify-start gap-xl">
      <div className="flex shrink-0 grow items-center gap-2xs text-sm">
        {title}
        <Tooltip description={description} title={title}>
          <QuestionMarkCircleIcon
            className="size-4 text-action-primary"
            onClick={(e) => e.preventDefault()}
          />
        </Tooltip>
      </div>
      <Input
        suffix={token?.symbol}
        placeholder="Enter amount"
        disabled={!token || condition.isUnlimited}
        value={condition.value}
        onChange={(e) => onChangeValue(e.target.value)}
      />
      <label className="flex items-center text-sm leading-none text-headings">
        <Checkbox
          checked={condition.isUnlimited}
          onCheckedChange={onUnlimitedChange}
          disabled={!token}
          className="mr-3"
        />
        <span className="cursor-pointer select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          Unlimited
        </span>
      </label>
    </div>
  );
};

export const SwapLimitForm = ({
  rule,
  safe,
  onChangeRule,
}: Readonly<{
  rule: SwapLimitRuleType;
  safe: OrganizationSafeCompact | undefined;
  onChangeRule: (rule: SwapLimitRuleType) => void;
}>) => {
  const [outputToken, setOutputToken] = useState<TokenBasicInfo | undefined>(
    rule.tradingPair.outputToken,
  );
  const [inputToken, setInputToken] = useState<TokenBasicInfo | undefined>(
    rule.tradingPair.inputToken,
  );

  const handleChangeInputToken = useCallback(
    (value: TokenBasicInfo | undefined) => {
      setInputToken(value);
      onChangeRule({
        ...rule,
        tradingPair: {
          ...rule.tradingPair,
          inputToken: value,
        },
      });
    },
    [onChangeRule, rule],
  );

  const handleChangeOutputToken = useCallback(
    (value: TokenBasicInfo | undefined) => {
      setOutputToken(value);
      onChangeRule({
        ...rule,
        tradingPair: {
          ...rule.tradingPair,
          outputToken: value,
        },
      });
    },
    [onChangeRule, rule],
  );

  const handleChangeValue = useCallback(
    (value: string, type: SwapLimitConditionType) => {
      onChangeRule(
        produce(rule, (draft) => {
          draft.conditions[type].value = value;
        }),
      );
    },
    [onChangeRule, rule],
  );

  const handleUnlimitedChange = useCallback(
    (type: SwapLimitConditionType) => {
      onChangeRule(
        produce(rule, (draft) => {
          draft.conditions[type].isUnlimited =
            !rule.conditions[type].isUnlimited;

          if (draft.conditions[type].isUnlimited)
            draft.conditions[type].value = "0";
        }),
      );
    },
    [onChangeRule, rule],
  );

  const handlePeriodChange = useCallback(
    (value: string) => {
      onChangeRule({
        ...rule,
        timePeriod: value as TimePeriod,
      });
    },
    [onChangeRule, rule],
  );

  return (
    <div>
      <Card className="flex flex-col gap-2xs">
        <p className="font-medium text-headings">Trading Pair</p>
        <Divider />
        <div className="flex flex-col items-center gap-2xs">
          <TokensSelect
            multiple={false}
            onChange={handleChangeInputToken}
            value={inputToken}
            chainId={
              safe ? ChainId.ofInt(BigInt(safe.chainId)) : ChainId.ETH_MAINNET
            }
            placeholder="Select Input Token"
            label="Input Token"
          />
          <Button
            variant="outline"
            size="icon"
            icon={<ArrowDownIcon className="size-4" />}
            type="button"
          />
          <TokensSelect
            multiple={false}
            onChange={handleChangeOutputToken}
            value={outputToken}
            chainId={
              safe ? ChainId.ofInt(BigInt(safe.chainId)) : ChainId.ETH_MAINNET
            }
            placeholder="Select Output Token"
            label="Output Token"
          />
        </div>
      </Card>
      <Divider className="my-4 bg-action-disabled" />
      <Card className="flex flex-col gap-2xs">
        <p className="font-medium text-headings">Options</p>
        <SwapLimitCondition
          condition={rule.conditions.buyLimit}
          description="The maximum amount of the input token that can be swapped for the output token within the time period."
          title="Buying Limit"
          token={inputToken}
          onChangeValue={(value) => handleChangeValue(value, "buyLimit")}
          onUnlimitedChange={() => handleUnlimitedChange("buyLimit")}
        />
        <SwapLimitCondition
          condition={rule.conditions.sellLimit}
          description="The maximum amount of the output token that can be swapped for the input token within the time period."
          title="Selling Limit"
          token={outputToken}
          onChangeValue={(value) => handleChangeValue(value, "sellLimit")}
          onUnlimitedChange={() => handleUnlimitedChange("sellLimit")}
        />
      </Card>
      <Select onValueChange={handlePeriodChange} value={rule.timePeriod}>
        <SelectTrigger className="mt-3">
          <SelectValue placeholder="Select time period" />
        </SelectTrigger>
        <SelectContent className="max-h-52">
          <SelectGroup>
            <SelectItem value={TimePeriodEnum.Daily}>Daily</SelectItem>
            <SelectItem value={TimePeriodEnum.Weekly}>Weekly</SelectItem>
            <SelectItem value={TimePeriodEnum.Monthly}>Monthly</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};
