import { OrganizationId } from "../../database/schema";
import { getSafeOrganizationId } from "../../safe/database/getSafeOrganizationId";
import { getSafeOwners } from "../../safe/util/getSafeOwners";
import { getContactsByWalletAddresses } from "../../wallet/database/getContact";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const getEmailsOfSafeOwners = async ({
  safeAddress,
  chainId,
  orgId,
}: {
  safeAddress: Address;
  chainId: ChainId;
  orgId?: OrganizationId; // optional as we can query it for you
}) => {
  const safeOwners = await getSafeOwners(chainId, safeAddress);
  if (!safeOwners?.length) {
    throw new Error(`No owners found for safe ${safeAddress}`);
  }
  const safeOrgId =
    orgId ?? (await getSafeOrganizationId(safeAddress, chainId));
  if (!safeOrgId) {
    throw new Error(`No organization found for safe ${safeAddress}`);
  }

  const toEmails = (
    await getContactsByWalletAddresses(safeOrgId, [...safeOwners])
  ).map((contact) => contact.email);

  return { toEmails, safeOwners, safeOrgId };
};
