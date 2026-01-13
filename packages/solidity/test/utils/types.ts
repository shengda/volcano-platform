export enum GasEfficentBool {
  Undefined,
  True,
  False,
}

export type FunctionAccess = {
  sig: string;
  valueLimit: bigint;
  approvals: bigint;
  operation: number;
};

export const EmptyExistenceValue =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

export const DeactivatedValue =
  "0x0000000000000000000000000000000000000000000000000000000000000001";

export const OneAddressValue = "0x0000000000000000000000000000000000000001";

export const FunctionAccessTupleType =
  "tuple(bytes4 sig, uint256 valueLimit, uint8 operation, uint8 approvals)";

export enum AddWhichPolicies {
  SpendingLimitOnly,
  CallOnly,
  SwapLimitOnly,
  SpendingAndCall,
  SwapAndCall,
}
