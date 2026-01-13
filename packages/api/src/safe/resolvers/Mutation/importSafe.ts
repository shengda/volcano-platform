import { mapSafe } from "../Query/safe";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle/src/database";
import { safes } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";
import { getOrgWalletByAddressAndType } from "@fountain/drizzle/src/wallet/database/getWallet";
import {
  verifySafeConnectedToModule,
  getSafeOwners,
  verifyIsSafe,
} from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { getNetworkByChainId } from "@fountain/protocol-sdk/src/networks";

export const importSafe: NonNullable<MutationResolvers["importSafe"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const userOrg = assertOrganizationAccess(authInfo.user, input.organizationId);

  if (!hasPermission(userOrg.role, "CREATE_SAFE")) {
    throw new Error("Unauthorized");
  }

  // Verify that `address` does indeed have a safe deployed to it
  const isSafe = await verifyIsSafe(input.address, input.chainId);
  if (!isSafe) {
    throw new Error("No safe found at address");
  }

  // Verify that `chainId` is supported.
  const network = getNetworkByChainId(input.chainId);
  if (!network) {
    throw new Error("Unknown network ID.");
  }
  if (!network.isSupported) {
    throw new Error("Unsupported network.");
  }

  const isModuleEnabled = await verifySafeConnectedToModule(
    input.address,
    input.chainId,
  );

  if (!isModuleEnabled) {
    LOG.warn("Fountain module is not enabled for this Safe", {
      safeAddress: input.address,
      chainId: input.chainId,
    });
  }

  const safeOwners = await getSafeOwners(input.address, input.chainId);

  for (const address of safeOwners) {
    const userWallet = await getOrgWalletByAddressAndType(
      input.organizationId,
      address,
      "INTERNAL",
    );

    if (!userWallet) {
      LOG.warn("Safe owner wallet is not registered", {
        safeAddress: input.address,
        chainId: input.chainId,
      });
    }
  }

  const [safe] = await drizzle()
    .insert(safes)
    .values({
      name: input.name,
      address: input.address,
      organizationId: input.organizationId,
      chainId: input.chainId,
    })
    .returning();

  if (safe === undefined) {
    throw new Error("Something went wrong when inserting a Safe");
  }

  return mapSafe(safe);
};
