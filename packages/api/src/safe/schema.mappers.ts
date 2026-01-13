// TODO: figure out a way to avoid copying this.
import { SafeState } from "../graphql/generated/types.generated";
import { SafeId } from "@fountain/drizzle";
import { OrganizationId } from "@fountain/drizzle/src/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

// Ideally we'd do something like Except<Safe, "policy">;
export type SafeMapper = {
  __typename?: "Safe";
  safeAddress: Address;
  name: string;
  state: SafeState;
  organizationId: OrganizationId;
  safeId: SafeId;
  chainId: ChainId;
};
