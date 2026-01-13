import { FunctionAccess } from "../../policies";
import { Address } from "../../types/Address";
import { TransactionHash } from "../../types/TransactionHash";

export type AccessListSetEvent = {
  id: string;
  groupId: string;
  target: string;
  policyHash: string;
  functionAccesses: FunctionAccess[];
  blockNumber: bigint;
  transactionHash: TransactionHash;
};

export type AccessListSetEventEnriched = AccessListSetEvent & {
  chainId: number;
  address: Address;
};
