import z from "zod";
import {
  TIME_PERIODS_TO_BIGINT,
  TimePeriod,
  TimePeriodSchema,
} from "../spending-limit-policy";
import { swapPolicyInterface } from "../../constants";
import { bind, DecodeFunction, MaybeDecoded } from "../types";
import { unreachable } from "@fountain/common/src/Assert";
import { Address } from "../../types/Address";
import { comparing, comparingWith } from "@fountain/common/src/Comparator";

export const SwapLimitSchema = z.object({
  inputTokenAmount: z.bigint(),
  outputToken: Address.schema,
  timePeriod: TimePeriodSchema,
});

export const SwapLimitTupleType =
  "tuple(uint256 inputTokenAmount,address outputToken,uint8 timePeriod)";

export const SwapLimitComparator = comparing(
  (x: SwapLimit) => x.inputTokenAmount,
)
  .andThen(comparingWith((x: SwapLimit) => x.timePeriod, TimePeriod.comparator))
  .andThen(comparing((x: SwapLimit) => x.outputToken.toLowerCase()));

export type SwapLimit = z.infer<typeof SwapLimitSchema>;

export type SwapPolicy = {
  inputToken: Address;
  swapLimits: SwapLimit[];
};

export const ADD_SWAP_LIMITS_POLICY_TAG = "swap_policy_add_limits";

type SwapPolicyChanges = Readonly<{
  [ADD_SWAP_LIMITS_POLICY_TAG]: Readonly<{
    type: typeof ADD_SWAP_LIMITS_POLICY_TAG;
    groupId: string;
    inputToken: Address;
    limits: ReadonlyArray<SwapLimit>;
  }>;
}>;

// addSwapLimits(bytes32 groupId, address token, SwapLimit[] calldata limits)
export type AddSwapLimits =
  SwapPolicyChanges[typeof ADD_SWAP_LIMITS_POLICY_TAG];

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof swapPolicyInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) === swapPolicyInterface.getFunction(functionName).selector
  );
};

export type SwapPolicyChange = SwapPolicyChanges[keyof SwapPolicyChanges];

type Encoder<T> = Readonly<{
  encode(t: T): string;
  decode: DecodeFunction<SwapPolicyChange>;
}>;

const ENCODERS: Readonly<{
  [K in keyof SwapPolicyChanges]: Encoder<SwapPolicyChanges[K]>;
}> = {
  [ADD_SWAP_LIMITS_POLICY_TAG]: {
    encode: ({ groupId, inputToken, limits }: AddSwapLimits): string => {
      return swapPolicyInterface.encodeFunctionData("addSwapLimits", [
        groupId,
        inputToken,
        limits.map((limit) => ({
          ...limit,
          timePeriod: TIME_PERIODS_TO_BIGINT[limit.timePeriod],
        })),
      ]);
    },
    decode: (data): MaybeDecoded<SwapPolicyChange> => {
      if (typeof data !== "string" || !isOfSelector(data, "addSwapLimits")) {
        return data;
      }
      const [groupId, inputToken, limits] =
        swapPolicyInterface.decodeFunctionData("addSwapLimits", data);

      return {
        type: ADD_SWAP_LIMITS_POLICY_TAG,
        groupId,
        inputToken,
        limits: limits.map((limit) => {
          return {
            inputTokenAmount: limit.inputTokenAmount,
            outputToken: limit.outputToken,
            timePeriod: TimePeriodSchema.parse(limit.timePeriod),
          };
        }),
      };
    },
  },
};

export const encodeSwapPolicyChange = (change: SwapPolicyChange): string => {
  switch (change.type) {
    case ADD_SWAP_LIMITS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    default:
      return unreachable(change.type);
  }
};

export function decodeSwapPolicyChanges(calls: string[]) {
  const allDecoders: DecodeFunction<SwapPolicyChange>[] = Object.values(
    ENCODERS,
  ).map((x) => x.decode);

  return bind<SwapPolicyChange>(allDecoders)(calls).flatMap((x) => {
    // If `x` is a string, we couldn't deserialize it.
    if (typeof x === "string") return [];
    return [x];
  });
}

export type SwapPolicyChangeTag = keyof SwapPolicyChanges;
export const SWAP_POLICY_CHANGE_TAGS = Object.keys(ENCODERS);
