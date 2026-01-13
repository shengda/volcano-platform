import { getAssetMetadata } from "../../asset/loaders/balanceLoader";
import { OrganizationId } from "../../database/schema";
import { getSafeByAddress } from "../../safe/database/getSafeByAddress";
import { getContactByWalletAddress } from "../../wallet/database/getContact";
import { formatAmount, truncate } from "./formatting";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import BN from "bignumber.js";

const getNameFromContactOrSafe = async (
  orgId: OrganizationId,
  address: Address,
) => {
  const contact = await getContactByWalletAddress(orgId, address);
  if (contact) {
    return `${contact.firstName} ${contact.lastName}`;
  }
  const safe = await getSafeByAddress(address, orgId);
  if (safe) {
    return safe.name;
  }
  return null;
};

export const mapTransfers = async (transfers, safeOrgId, chainId) => {
  if (!transfers?.length) {
    return [];
  }
  return await Promise.all(
    transfers.map(async (transfer) => {
      const fromName = await getNameFromContactOrSafe(safeOrgId, transfer.from);
      const toName = await getNameFromContactOrSafe(safeOrgId, transfer.to);

      const tokenMetadata = await getAssetMetadata(
        chainId,
        transfer.tokenAddress,
      );

      let formattedAmount;
      if (tokenMetadata) {
        const transferValue = new BN(transfer.value).shiftedBy(
          -(tokenMetadata?.decimals ?? 0),
        );
        formattedAmount = formatAmount(transferValue.toString(), {
          significantDigits: 3,
        });
      } else {
        formattedAmount = "??";
      }

      return {
        fromAddress: transfer.from,
        fromAddressTrunc: truncate(transfer.from),
        fromName,
        toAddress: transfer.to,
        toAddressTrunc: truncate(transfer.to),
        toName,
        value: formattedAmount,
        symbol: tokenMetadata?.symbol ?? "",
      };
    }),
  );
};
