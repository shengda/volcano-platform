import { ethers } from "ethers";
import {
  BalanceTriggerResolver,
  PriceTriggerResolver,
} from "../../typechain-types";
const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export enum Module {
  RESOLVER,
  DEPRECATED_TIME,
  PROXY,
  SINGLE_EXEC,
  WEB3_FUNCTION,
  TRIGGER,
}

export type ModuleData = {
  modules: Module[];
  args: string[];
};

export enum TriggerType {
  TIME,
  CRON,
  EVENT,
  BLOCK,
}

export type TimeTrigger = {
  type: TriggerType.TIME;
  interval: number;
  start?: number;
};

export type CronTrigger = {
  type: TriggerType.CRON;
  cron: string;
};

export type TriggerConfig = TimeTrigger | CronTrigger;

export enum Operation {
  Call,
  DelegateCall,
}

export type Tx = {
  to: string;
  data: string;
  value: bigint;
  operation: Operation;
};

export enum Condition {
  LessThan,
  LessThanOrEqual,
  GreaterThan,
  GreaterThanOrEqual,
}

export type BalanceTrigger = {
  target: string;
  token: string;
  threshold: bigint;
  condition: Condition;
};

export const encodeResolverArgs = (
  resolverAddress: string,
  resolverData: string,
): string => {
  const encoded = defaultAbiCoder.encode(
    ["address", "bytes"],
    [resolverAddress, resolverData],
  );

  return encoded;
};

export const encodeTimeArgs = (startTime: number, interval: number): string => {
  const encoded = defaultAbiCoder.encode(
    ["uint128", "uint128"],
    [startTime, interval],
  );

  return encoded;
};

export const encodeTriggerArgs = (trigger: TriggerConfig): string => {
  let triggerArgs: string;

  if (trigger.type === TriggerType.TIME) {
    const triggerBytes = defaultAbiCoder.encode(
      ["uint128", "uint128"],
      [trigger.start ?? 0, trigger.interval],
    );

    triggerArgs = defaultAbiCoder.encode(
      ["uint128", "bytes"],
      [Number(TriggerType.TIME), triggerBytes],
    );
  } else {
    const triggerBytes = defaultAbiCoder.encode(["string"], [trigger.cron]);

    triggerArgs = defaultAbiCoder.encode(
      ["uint8", "bytes"],
      [Number(TriggerType.CRON), triggerBytes],
    );
  }

  return triggerArgs;
};

export const encodeBalanceTriggerArgs = (
  triggers: BalanceTriggerResolver.BalanceTriggerStruct[],
): string => {
  const encoded = defaultAbiCoder.encode(
    ["tuple(address, address, uint256, uint8)[]"],
    [
      triggers.map((trigger) => [
        trigger.target,
        trigger.token,
        trigger.threshold,
        trigger.condition,
      ]),
    ],
  );

  return encoded;
};

export const getTaskId = (
  taskCreator: string,
  execAddress: string,
  execSelector: string,
  moduleData: ModuleData,
  feeToken: string,
): string => {
  const encoded = defaultAbiCoder.encode(
    ["address", "address", "bytes4", "tuple(uint8[], bytes[])", "address"],
    [
      taskCreator,
      execAddress,
      execSelector,
      [moduleData.modules, moduleData.args],
      feeToken,
    ],
  );

  return ethers.keccak256(encoded);
};

export const getAutomationHash = (
  safeAddress: string,
  automationNonce: bigint,
  tx: Tx,
): string => {
  const encoded = defaultAbiCoder.encode(
    ["address", "uint256", "tuple(address, bytes, uint256, uint8)"],
    [safeAddress, automationNonce, [tx.to, tx.data, tx.value, tx.operation]],
  );

  return ethers.keccak256(encoded);
};

export const encodePriceTriggerArgs = (
  triggers: PriceTriggerResolver.PriceTriggerStruct[],
): string => {
  const encoded = defaultAbiCoder.encode(
    ["tuple(address, address, address, uint256, uint8, bytes)[]"],
    [
      triggers.map((trigger) => [
        trigger.baseAsset,
        trigger.quoteAsset,
        trigger.oracle,
        trigger.threshold,
        trigger.condition,
        trigger.additionalArgs,
      ]),
    ],
  );

  return encoded;
};
