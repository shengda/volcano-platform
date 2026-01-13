import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle";
import { customAbis } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";

export const createCustomAbi: NonNullable<
  MutationResolvers["createCustomAbi"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) {
    throw new Error("Unauthorized");
  }

  const organization = assertOrganizationAccess(
    authInfo.user,
    input.organizationId,
  );

  // Create custom ABI
  const [abi] = await drizzle()
    .insert(customAbis)
    .values({
      abi: input.abi,
      chainId: input.chainId,
      contractAddress: input.contractAddress,
      organizationId: organization.organizationId,
      name: input.name,
    })
    .returning();

  if (!abi) {
    throw new Error("Failed to create custom ABI");
  }

  return abi;
};
