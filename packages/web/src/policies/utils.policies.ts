import { CustomAbi, PolicyType, TimePeriod } from "../gql/generated/graphql";
import { AddressType } from "../utils/addresses";
import { unreachable } from "@fountain/common/src/Assert";
import { AllowAllAddress, PolicyContractType } from "@fountain/protocol-sdk";
import { TokenBasicInfo } from "@fountain/protocol-sdk/src/assets/types";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { AbiFunction } from "viem";

type TypeOfRule = "spending-limit" | "smart-contract" | "swap-limit";

type BaseRuleType = {
  type: TypeOfRule;
  id: string;
};

export type SpendingLimitRuleType = BaseRuleType & {
  type: "spending-limit";
  asset: TokenBasicInfo | undefined;
  conditions: Array<{
    id: string;
    greaterThan: string;
    ownerApproval: string;
    timePeriod: TimePeriod;
  }>;
  whitelistedAddresses: Array<AddressType> | undefined | AllowAllAddress;
};

export type SmartContractRuleType = BaseRuleType & {
  type: "smart-contract";
  contract: CustomAbi | undefined;
  selectedFunctions: AbiFunction[] | undefined;
  allowAll: boolean;
};

export type SwapLimitRuleCondition = {
  value: string | undefined;
  isUnlimited: boolean;
};

export type SwapLimitRuleType = BaseRuleType & {
  type: "swap-limit";
  tradingPair: {
    inputToken: TokenBasicInfo | undefined;
    outputToken: TokenBasicInfo | undefined;
  };
  conditions: {
    buyLimit: SwapLimitRuleCondition;
    sellLimit: SwapLimitRuleCondition;
  };
  timePeriod: TimePeriod;
};

export type SwapLimitConditionType = keyof SwapLimitRuleType["conditions"];

export type RuleType =
  | SpendingLimitRuleType
  | SmartContractRuleType
  | SwapLimitRuleType;

export type Rule = {
  id: string;
  conditions: Array<{
    id: string;
    greaterThan: string;
    ownerApproval: string;
    timePeriod: TimePeriod;
  }>;
  whitelistedAddresses: Array<AddressType> | undefined;
  asset: string | undefined;
};

export type RuleGroupErrorType = {
  id: string;
  delegates: boolean;
  rules: boolean;
};

export const isRuleInvalid = (rule: RuleType) => {
  if (rule.type === "spending-limit")
    return (
      !rule.asset ||
      !rule.whitelistedAddresses ||
      rule.whitelistedAddresses.length === 0 ||
      rule.conditions.some(
        (c) =>
          Number.isNaN(Number(c.greaterThan)) ||
          Number.isNaN(Number(c.ownerApproval)) ||
          !c.timePeriod ||
          !c.id,
      )
    );

  if (rule.type === "smart-contract") {
    return (
      !rule.contract ||
      !rule.contract.contractAddress ||
      Address.ofString(rule.contract.contractAddress) === undefined ||
      !rule.id ||
      (!rule.allowAll &&
        (!rule.selectedFunctions || rule.selectedFunctions.length === 0))
    );
  }

  if (rule.type === "swap-limit") {
    return (
      !rule.tradingPair.inputToken ||
      !rule.tradingPair.outputToken ||
      (!rule.conditions.buyLimit.isUnlimited &&
        ((rule.conditions.buyLimit.value ?? "") === "" ||
          Number.isNaN(Number(rule.conditions.buyLimit.value)))) ||
      (!rule.conditions.sellLimit.isUnlimited &&
        ((rule.conditions.sellLimit.value ?? "") === "" ||
          Number.isNaN(Number(rule.conditions.sellLimit.value))))
    );
  }

  return false;
};

export const getAddressByTypename = (wallet: AddressType): Address => {
  switch (wallet.__typename) {
    case "ExternalWallet":
    case "InternalWallet":
      return Address.ofStringOrThrow(wallet.address);
    case "Safe":
      return Address.ofStringOrThrow(wallet.safeAddress);
    default:
      return Address.ofStringOrThrow("");
  }
};

export const getAddressIdByTypename = (wallet: AddressType): string => {
  switch (wallet.__typename) {
    case "ExternalWallet":
    case "InternalWallet":
      return wallet.walletId;
    case "Safe":
      return wallet.safeId;
    default:
      return "";
  }
};

export const mapPolicyTypeToPolicyContractType = (
  policyType: PolicyType,
): PolicyContractType => {
  switch (policyType) {
    case PolicyType.Allowlist:
      return "allowlistPolicy";
    case PolicyType.SpendingLimit:
      return "spending";
    case PolicyType.SwapLimit:
      return "swapLimitPolicy";
    default:
      return unreachable(policyType);
  }
};
