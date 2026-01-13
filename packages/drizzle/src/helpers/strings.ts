import { isHexString } from "ethers";

export const hexOrThrow = (value: string) => {
  if (!isHexString(value)) {
    throw new Error(`Expected hex string, got ${value}`);
  }

  return value;
};
