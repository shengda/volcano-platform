import z from "zod";
import {
  Comparator,
  comparing,
  comparingWith,
} from "@fountain/common/src/Comparator";
import {
  DecodeFunction,
  MaybeDecoded,
  bind,
  spendingLimitPolicyInterface,
} from "../..";
import { AssertTrue, Equals } from "@fountain/common/src/TypeAssertions";
import { Address } from "../../types/Address";

export const ALLOW_ALL_ADDRESS = Address.ofStringOrThrow(
  "0x0000000000000000000000000000000000000001",
);
export type AllowAllAddress = typeof ALLOW_ALL_ADDRESS;

const DAILY = 0n;
const WEEKLY = 1n;
const MONTHLY = 2n;

export const TimePeriodSchema = z
  .union([z.literal(DAILY), z.literal(WEEKLY), z.literal(MONTHLY)])
  .transform<TimePeriod>((value) => {
    switch (value) {
      case DAILY:
        return "Daily";
      case WEEKLY:
        return "Weekly";
      case MONTHLY:
        return "Monthly";
    }
  });

export enum TimePeriodEnum {
  Daily = "Daily",
  Weekly = "Weekly",
  Monthly = "Monthly",
}
export type TimePeriod = keyof typeof TimePeriodEnum;

export const TimePeriod = {
  schema: TimePeriodSchema,
  format: (timePeriod: TimePeriod): 0n | 1n | 2n => {
    switch (timePeriod) {
      case "Daily":
        return DAILY;
      case "Weekly":
        return WEEKLY;
      case "Monthly":
        return MONTHLY;
    }
  },
  comparator: ((): Comparator<TimePeriod> => {
    return comparing((x) => Object.keys(TimePeriodEnum).indexOf(x));
  })(),
} as const;

export type SpendingLimit = {
  valueLimit: bigint;
  timePeriod: TimePeriod;
  approvals: bigint;
};

export const SpendingLimit = {
  schema: z
    .tuple([z.bigint(), TimePeriodSchema, z.bigint()])
    .transform<SpendingLimit>(([valueLimit, timePeriod, approvals]) => {
      return {
        valueLimit,
        timePeriod,
        approvals,
      };
    }),
  comparator: comparingWith(
    (x: SpendingLimit) => x.timePeriod,
    TimePeriod.comparator,
  ).andThen(comparing((x) => x.valueLimit)),
} as const;

export const SpendingLimitTupleType =
  "tuple(uint256 valueLimit,uint8 timePeriod,uint8 approvals)";

export type TransferControlPolicy = {
  tokenAddress: Address;
  destinations: Address[];
  spendingLimits: SpendingLimit[];
};

export const ADD_DESTINATIONS_POLICY_TAG = "spending_limit_add_destinations";
export const REMOVE_DESTINATIONS_POLICY_TAG =
  "spending_limit_remove_destinations";
export const ADD_SPENDING_LIMITS_POLICY_TAG =
  "spending_limit_add_spending_limits";

type SpendingLimitPolicyChanges = Readonly<{
  [ADD_DESTINATIONS_POLICY_TAG]: Readonly<{
    type: typeof ADD_DESTINATIONS_POLICY_TAG;
    groupId: string;
    token: Address;
    destinations: ReadonlyArray<Address>;
  }>;
  [REMOVE_DESTINATIONS_POLICY_TAG]: Readonly<{
    type: typeof REMOVE_DESTINATIONS_POLICY_TAG;
    groupId: string;
    token: Address;
    destinations: ReadonlyArray<Address>;
  }>;
  [ADD_SPENDING_LIMITS_POLICY_TAG]: Readonly<{
    type: typeof ADD_SPENDING_LIMITS_POLICY_TAG;
    groupId: string;
    token: Address;
    limits: ReadonlyArray<SpendingLimit>;
  }>;
}>;

// addDestinations(bytes32 groupId, address[] calldata destination)
export type AddDestinations =
  SpendingLimitPolicyChanges[typeof ADD_DESTINATIONS_POLICY_TAG];

// removeDestinations(bytes32 groupId, address[] calldata destination)
export type RemoveDestinations =
  SpendingLimitPolicyChanges[typeof REMOVE_DESTINATIONS_POLICY_TAG];

// addSpendingLimits(bytes32 groupId, address token, SpendingLimit[] calldata limits)
export type AddSpendingLimits =
  SpendingLimitPolicyChanges[typeof ADD_SPENDING_LIMITS_POLICY_TAG];

const AddSpendingLimits = {
  schema: z
    .tuple([z.string(), Address.schema, z.array(SpendingLimit.schema)])
    .transform<AddSpendingLimits>(([groupId, token, limits]) => ({
      type: ADD_SPENDING_LIMITS_POLICY_TAG,
      groupId,
      token,
      limits,
    })),
} as const;

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof spendingLimitPolicyInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) ===
    spendingLimitPolicyInterface.getFunction(functionName)?.selector
  );
};

export type SpendingLimitPolicyChange =
  SpendingLimitPolicyChanges[keyof SpendingLimitPolicyChanges];

type Encoder<T> = Readonly<{
  encode(t: T): string;
  decode: DecodeFunction<SpendingLimitPolicyChange>;
}>;

const ENCODERS: Readonly<{
  [K in keyof SpendingLimitPolicyChanges]: Encoder<
    SpendingLimitPolicyChanges[K]
  >;
}> = {
  [ADD_DESTINATIONS_POLICY_TAG]: {
    encode: ({ groupId, token, destinations }: AddDestinations): string => {
      return spendingLimitPolicyInterface.encodeFunctionData(
        "addDestinations",
        [groupId, token, [...destinations]],
      );
    },
    decode: (data): MaybeDecoded<SpendingLimitPolicyChange> => {
      if (typeof data !== "string" || !isOfSelector(data, "addDestinations")) {
        return data;
      }
      const [groupId, token, destinations] =
        spendingLimitPolicyInterface.decodeFunctionData(
          "addDestinations",
          data,
        );

      return {
        type: ADD_DESTINATIONS_POLICY_TAG,
        groupId,
        token,
        destinations,
      };
    },
  },
  [REMOVE_DESTINATIONS_POLICY_TAG]: {
    encode: ({ groupId, token, destinations }: RemoveDestinations): string => {
      return spendingLimitPolicyInterface.encodeFunctionData(
        "removeDestinations",
        [groupId, token, [...destinations]],
      );
    },
    decode: (data): MaybeDecoded<SpendingLimitPolicyChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "removeDestinations")
      ) {
        return data;
      }
      const [groupId, token, destinations] =
        spendingLimitPolicyInterface.decodeFunctionData(
          "removeDestinations",
          data,
        );

      return {
        type: REMOVE_DESTINATIONS_POLICY_TAG,
        groupId,
        token,
        destinations,
      };
    },
  },
  [ADD_SPENDING_LIMITS_POLICY_TAG]: {
    encode: ({ groupId, token, limits }: AddSpendingLimits): string => {
      return spendingLimitPolicyInterface.encodeFunctionData(
        "addSpendingLimits",
        [
          groupId,
          token,
          limits.map((limit) => ({
            ...limit,
            timePeriod: TIME_PERIODS_TO_BIGINT[limit.timePeriod],
          })),
        ],
      );
    },
    decode: (data): MaybeDecoded<SpendingLimitPolicyChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "addSpendingLimits")
      ) {
        return data;
      }
      const spendingLimits = spendingLimitPolicyInterface.decodeFunctionData(
        "addSpendingLimits",
        data,
      );
      return AddSpendingLimits.schema.parse(spendingLimits);
    },
  },
};

export function encodeSpendingLimitPolicyChange(
  change: SpendingLimitPolicyChange,
): string {
  switch (change.type) {
    case ADD_DESTINATIONS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case REMOVE_DESTINATIONS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case ADD_SPENDING_LIMITS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
  }
}

export function decodeSpendingLimitPolicyChanges(calls: string[]) {
  const allDecoders: DecodeFunction<SpendingLimitPolicyChange>[] =
    Object.values(ENCODERS).map((x) => x.decode);

  return bind<SpendingLimitPolicyChange>(allDecoders)(calls).flatMap((x) => {
    // If `x` is a string, we couldn't deserialize it.
    if (typeof x === "string") return [];
    return [x];
  });
}

export type SpendingLimitPolicyChangeTag = keyof SpendingLimitPolicyChanges;
export const SPENDING_LIMIT_POLICY_CHANGE_TAGS = Object.keys(ENCODERS);

type _assert_tags_equal_ = AssertTrue<
  Equals<SpendingLimitPolicyChangeTag, keyof SpendingLimitPolicyChanges>
>;

export const TIME_PERIODS_TO_BIGINT = {
  Daily: 0n,
  Weekly: 1n,
  Monthly: 2n,
} as const satisfies Record<TimePeriod, bigint>;
