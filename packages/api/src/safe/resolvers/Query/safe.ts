import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle";
import { SafeId, safes } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { eq, and } from "drizzle-orm";
import { AsyncReturnType } from "type-fest";

export const safe: NonNullable<QueryResolvers["safe"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!input.safeId && (!input.safeAddress || !input.chainId)) {
    throw new Error(
      "Either `safeId` or both `safeAddress` and `chainId` must be provided",
    );
  }
  if (!authInfo?.user) throw new Error("Unauthenticated");

  let safe: AsyncReturnType<typeof getSafeById> | undefined = undefined;
  if (input.safeId) {
    safe = await getSafeByIdIfExists(input.safeId);
  } else if (input.safeAddress && input.chainId) {
    safe = await getSafeByAddressAndChainId(
      Address.ofStringOrThrow(input.safeAddress),
      input.chainId,
    );
  }

  if (safe === undefined) {
    if (input.throwIfNotFound === false) {
      return undefined;
    }

    throw new Error("Safe not found");
  }

  assertOrganizationAccess(authInfo.user, safe.organizationId);
  return mapSafe(safe);
};

const getSafeByIdIfExists = async (safeId: SafeId) => {
  const safe = await drizzle().query.safes.findFirst({
    where: eq(safes.id, safeId),
  });

  return safe;
};

export async function getSafeById(safeId: SafeId) {
  const safe = await getSafeByIdIfExists(safeId);

  if (!safe) throw new Error("Safe not found");

  return safe;
}

export async function getSafeByAddressAndChainId(
  safeAddress: Address,
  chainId: ChainId,
) {
  const safe = await drizzle().query.safes.findFirst({
    where: and(eq(safes.address, safeAddress), eq(safes.chainId, chainId)),
  });

  return safe;
}

export async function getTypedSafe(safeId: SafeId): Promise<TypedSafe> {
  const dbSafe = await getSafeById(safeId);

  const address = Address.ofStringOrThrow(dbSafe.address);
  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
    dbSafe.chainId,
    address,
  );
  if (safeSdk === NO_SAFE_AT_ADDRESS) throw new Error("Safe not found!");

  return new TypedSafe(address, dbSafe.chainId, safeSdk);
}

export const mapSafe = (safe: AsyncReturnType<typeof getSafeById>) => ({
  safeId: safe.id,
  name: safe.name,
  safeAddress: Address.ofStringOrThrow(safe.address),
  organizationId: safe.organizationId,
  chainId: safe.chainId,
  state: safe.state,
});
