import { getAssetMetadata } from "../../asset/loaders/balanceLoader";
import { config } from "../../config";
import { OrganizationId } from "../../database/schema";
import { getEmailService } from "../../email";
import { EmailData } from "../../email/emailInterface";
import { getSafeByAddress } from "../../safe/database/getSafeByAddress";
import { getContactByWalletAddress } from "../../wallet/database/getContact";
import { NotifyingFor } from "../types";
import { formatAmount, truncate } from "../utils/formatting";
import { getSafeIntentUrl } from "../utils/urls";
import { getEmailsOfSafeOwners } from "./utils";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  getDetailsFromTxHash,
  TransferTx,
} from "@fountain/protocol-sdk/src/indexing/getExecutedAutomationsDetails";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import BN from "bignumber.js";
import { format } from "date-fns";

const frontendBaseUrl = config("url.frontend");

type TransactionEmailArgs = {
  chainId: ChainId;
  type: NotifyingFor;
  uniqueId: TransactionHash; // taskId or safeIntentHash
  txHash: TransactionHash;
  safeAddress: Address;
};
export const sendTransactionExecutionEmail = async ({
  chainId,
  type,
  uniqueId,
  txHash,
  safeAddress,
}: TransactionEmailArgs) => {
  const executionDetails = await getDetailsFromTxHash({
    txHash,
    chainId,
    safeAddress,
  });

  if (!executionDetails) {
    throw new Error(`No execution details found for hash ${txHash}`);
  }

  const timestampText = executionDetails?.blockTimestamp
    ? format(
        Number(executionDetails.blockTimestamp) * 1000,
        "EEEE, MMMM do, yyyy HH:mm:ss",
      )
    : "Unknown date";

  const { toEmails, safeOrgId } = await getEmailsOfSafeOwners({
    safeAddress,
    chainId,
  });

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

  const mapTransfers = async (transfers: TransferTx[] | undefined) => {
    if (!transfers) {
      return [];
    }
    return await Promise.all(
      transfers?.map(async (transfer) => {
        const fromName = await getNameFromContactOrSafe(
          safeOrgId,
          transfer.from,
        );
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

  // Maps raw data and addresses to human readable data
  const mappedOutgoingTransfers = await mapTransfers(
    executionDetails.outgoingTransfers,
  );
  const mappedIncomingTransfers = await mapTransfers(
    executionDetails.incomingTransfers,
  );

  let safeIntentUrl;
  if (type === "intentAction") {
    safeIntentUrl = await getSafeIntentUrl({
      safeIntentHash: uniqueId,
      safeOrgId,
    });
  }
  for (const toEmail of toEmails) {
    const emailData: EmailData = {
      to: toEmail,
      template: "tx-execution-notification",
      variables: {
        timestampText,
        gasFee: executionDetails.gasFee,
        outgoingTransfers: mappedOutgoingTransfers ?? [],
        incomingTransfers: mappedIncomingTransfers ?? [],
        automationUrl:
          type === "automation"
            ? new URL(
                `organization/${safeOrgId}/automations/${safeAddress}-${uniqueId}-${chainId}`,
                frontendBaseUrl,
              ).toString()
            : requireNotNullish(safeIntentUrl),
      },
      subject: `Transaction Execution Notification: ${timestampText}`,
    };
    const emailService = getEmailService();
    await emailService.sendEmail(emailData);
  }
};
