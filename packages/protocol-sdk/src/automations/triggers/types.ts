import { ethers } from "ethers";
import { z } from "zod";
import { Address } from "../../types/Address";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export const TRIGGER_TYPE_TIME = 0;
export const TRIGGER_TYPE_CRON = 1;
export const TRIGGER_TYPE_EVENT = 2;
export const TRIGGER_TYPE_BLOCK = 3;

export const TRIGGER_TYPES = ["Time", "Cron", "Event", "Block"] as const;
export type TriggerType = (typeof TRIGGER_TYPES)[number];

export const TriggerTypeSchema = z
  .union([
    z.literal(TRIGGER_TYPE_TIME),
    z.literal(TRIGGER_TYPE_CRON),
    z.literal(TRIGGER_TYPE_EVENT),
    z.literal(TRIGGER_TYPE_BLOCK),
  ])
  .transform<TriggerType>((value) => {
    switch (value) {
      case TRIGGER_TYPE_TIME:
        return "Time";
      case TRIGGER_TYPE_CRON:
        return "Cron";
      case TRIGGER_TYPE_EVENT:
        return "Event";
      case TRIGGER_TYPE_BLOCK:
        return "Block";
    }
  });
export const TRIGGER_TYPE_TO_BIGINT: Record<TriggerType, number> = {
  Time: TRIGGER_TYPE_TIME,
  Cron: TRIGGER_TYPE_CRON,
  Event: TRIGGER_TYPE_EVENT,
  Block: TRIGGER_TYPE_BLOCK,
};

export type TimeTrigger = {
  type: typeof TRIGGER_TYPE_TIME;
  start: bigint;
  interval: bigint;
};

export type CronTrigger = {
  type: typeof TRIGGER_TYPE_CRON;
  expression: string;
};

export type EventTrigger = {
  type: typeof TRIGGER_TYPE_EVENT;
  address: Address;
  topics: string[][];
  blockConfirmations: bigint;
};

export type BlockTrigger = {
  type: typeof TRIGGER_TYPE_BLOCK;
};

export type Trigger = TimeTrigger | CronTrigger | EventTrigger | BlockTrigger;

export const encodeTrigger = (trigger: Trigger): string => {
  let triggerArgs;
  switch (trigger.type) {
    case TRIGGER_TYPE_TIME:
      triggerArgs = defaultAbiCoder.encode(
        ["uint128", "uint128"],
        [trigger.start, trigger.interval],
      );
      break;
    case TRIGGER_TYPE_CRON:
      triggerArgs = defaultAbiCoder.encode(["string"], [trigger.expression]);
      break;
    case TRIGGER_TYPE_EVENT:
      triggerArgs = defaultAbiCoder.encode(
        ["address", "bytes32[][]", "uint256"],
        [trigger.address, trigger.topics, trigger.blockConfirmations],
      );
      break;
    case TRIGGER_TYPE_BLOCK:
      triggerArgs = defaultAbiCoder.encode(["bytes"], ["0x"]);
      break;
  }

  return defaultAbiCoder.encode(
    ["uint8", "bytes"],
    [trigger.type, triggerArgs],
  );
};

export const decodeTrigger = (encoded: string): Trigger => {
  const [typeBn, triggerArgs] = defaultAbiCoder.decode(
    ["uint8", "bytes"],
    encoded,
  );

  const type = +typeBn.toString();
  // type must be one of 0, 1, 2, 3
  if (type > TRIGGER_TYPES.length) throw new Error("Type not supported");

  switch (+type) {
    case TRIGGER_TYPE_TIME: {
      const [start, interval] = defaultAbiCoder.decode(
        ["uint128", "uint128"],
        triggerArgs,
      );
      return { type: type as 0, start, interval };
    }
    case TRIGGER_TYPE_CRON: {
      const [expression] = defaultAbiCoder.decode(["string"], triggerArgs);
      return { type: type as 1, expression };
    }
    case TRIGGER_TYPE_EVENT: {
      const [address, topics, blockConfirmations] = defaultAbiCoder.decode(
        ["address", "bytes32[][]", "uint256"],
        triggerArgs,
      );
      return { type: type as 2, address, topics, blockConfirmations };
    }
    case TRIGGER_TYPE_BLOCK:
      return { type: type as 3 };
    default:
      throw new Error("Invalid trigger data");
  }
};
