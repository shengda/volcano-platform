export * from "./moduleUtils";
export * from "./safe";

import { getAddress, hexlify, randomBytes, ZeroAddress } from "ethers";

export const BOOL_UNDEFINED = 0;
export const BOOL_TRUE = 1;
export const BOOL_FALSE = 2;

export type GasEfficientBoolean =
  | typeof BOOL_UNDEFINED
  | typeof BOOL_TRUE
  | typeof BOOL_FALSE;

export enum TIME_PERIOD {
  HOURLY,
  DAILY,
  WEEKLY,
  MONTHLY,
}

export const randomBytesHex = (size: number) => hexlify(randomBytes(size));

export const randomAddress = () => getAddress(randomBytesHex(20));

export const randInRange = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export function randomChoice<Type>(choices: Type[]) {
  return choices[randInRange(0, choices.length - 1)];
}

export function randomChoiceArr<Type>(choices: Type[], length: number) {
  return arrayFill(length, () => randomChoice(choices));
}

export function arrayFill<Type>(length: number, func: () => Type): Type[] {
  return new Array(length).fill(0).map(func);
}
