import {
  Condition,
  LESS_THAN,
  LESS_THAN_OR_EQUAL,
  GREATER_THAN,
  GREATER_THAN_OR_EQUAL,
} from "./types";
import BN from "bignumber.js";

export const compareWithCondition = (
  a: string,
  b: string,
  condition: Condition,
): boolean => {
  const aBN = new BN(a);
  const bBN = new BN(b);
  switch (condition) {
    case LESS_THAN:
      return aBN.lt(bBN);
    case LESS_THAN_OR_EQUAL:
      return aBN.lte(bBN);
    case GREATER_THAN:
      return aBN.gt(bBN);
    case GREATER_THAN_OR_EQUAL:
      return aBN.gte(bBN);
  }
};
