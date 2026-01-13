import { faker } from "@faker-js/faker";
import { drizzle } from "@fountain/drizzle";
import { OrganizationId, safes } from "@fountain/drizzle/src/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

type Safe = typeof safes.$inferInsert;

export async function buildSafe(
  organizationId: OrganizationId,
  chainId: ChainId,
  partial: Partial<Safe> = {},
) {
  const [safe] = await drizzle()
    .insert(safes)
    .values({
      organizationId,
      name: faker.finance.accountName(),
      address: Address.ofStringOrThrow(faker.finance.ethereumAddress()),
      chainId,
      ...partial,
    })
    .returning();

  if (!safe) {
    throw new Error("Safe not created");
  }

  return safe;
}
