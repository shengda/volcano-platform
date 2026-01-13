import { Email } from "@fountain/common/src/Email";
import { drizzle, safes, startAutomationTransactions } from "@fountain/drizzle";
import { insertGelatoCheckResult } from "@fountain/drizzle/src/automations/database/insertGelatoCheckResult";
import { config } from "@fountain/drizzle/src/config";
import { getEmailService } from "@fountain/drizzle/src/email";
import { GelatoFailedExecutionEmailData } from "@fountain/drizzle/src/email/emailInterface";
import { getEmailsOfSafeOwners } from "@fountain/drizzle/src/notification/email/utils";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { RegisterGelatoCheckResultArgsSchema } from "@fountain/web3-functions/web3-functions/automation-manager/types";
import { and, eq } from "drizzle-orm";
import { Request, Response } from "express";
import { IncomingHttpHeaders } from "http";

const verifyHeaders = (headers: IncomingHttpHeaders) => {
  if (!headers["x-api-key"]) {
    return { status: 401, message: "No API key provided" };
  }
  if (!process.env.CLOUD_RUN_API_KEY) {
    return { status: 500, message: "CLOUD_RUN_API_KEY is not set" };
  }
  if (headers["x-api-key"] !== process.env.CLOUD_RUN_API_KEY) {
    return { status: 401, message: "Invalid API key" };
  }
  return undefined;
};
export const onRegisterGelatoCheckResultReq = async (
  req: Request,
  res: Response,
) => {
  const errorResult = verifyHeaders(req.headers);
  if (errorResult) {
    res.status(errorResult.status).send(errorResult.message);
    return;
  }

  const parsedArgs = RegisterGelatoCheckResultArgsSchema.parse(req.body);
  const {
    taskId,
    chainId,
    automationManagerAddress,
    errorMessage,
    canExec,
    execData,
    safeAddress,
  } = parsedArgs;

  const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const castedTaskId = TransactionHash.ofStringOrThrow(taskId);
  const castedSafeAddress = safeAddress
    ? Address.ofStringOrThrow(safeAddress)
    : undefined;
  await insertGelatoCheckResult({
    taskId: castedTaskId,
    chainId: castedChainId,
    automationManagerAddress: automationManagerAddress
      ? Address.ofStringOrThrow(automationManagerAddress)
      : undefined,
    safeAddress: castedSafeAddress,
    errorMessage,
    canExec,
    execData,
  });

  if (canExec && errorMessage && castedSafeAddress) {
    LOG.error("Failed to execute gelato run", {
      errorMessage,
      automationManagerAddress,
      taskId: castedTaskId,
    });
    await sendFailedGelatoEmails({
      safeAddress: castedSafeAddress,
      taskId: castedTaskId,
    });
  }
  res.status(200).send("OK");
};

const sendFailedGelatoEmails = async ({
  safeAddress,
  taskId,
}: {
  safeAddress: Address;
  taskId: TransactionHash;
}) => {
  const safeInfos = await drizzle()
    .select({
      id: safes.id,
      chainId: safes.chainId,
      organizationId: safes.organizationId,
    })
    .from(safes)
    .where(eq(safes.address, safeAddress));
  const safeInfo = safeInfos[0];
  if (!safeInfo) {
    LOG.error(
      "Got notified for a failing automation we don't have in our system",
      {
        safeAddress,
        taskId,
      },
    );
    return;
  }

  const { toEmails } = await getEmailsOfSafeOwners({
    safeAddress,
    chainId: safeInfo.chainId,
    orgId: safeInfo.organizationId,
  });

  const automation = await drizzle()
    .select({
      name: startAutomationTransactions.name,
    })
    .from(startAutomationTransactions)
    .where(
      and(
        eq(startAutomationTransactions.taskId, taskId),
        eq(startAutomationTransactions.safeId, safeInfo.id),
      ),
    );
  if (!automation?.[0]) {
    LOG.error(
      "Got notified for a failing automation we don't have in our system",
      {
        safeAddress,
        taskId,
      },
    );
    return;
  }
  const frontendUrlBase = config("url.frontend");
  // safeAddress, taskId, chainId
  const automationUrl = new URL(
    `organization/${safeInfo.organizationId}/automations/${safeAddress}-${taskId}-${safeInfo.chainId}`,
    frontendUrlBase,
  ).toString();

  const emailService = getEmailService();

  const emailData: GelatoFailedExecutionEmailData = {
    to: Email.ofStringOrThrow("leo@fountainplatform.com"),
    template: "gelato-failed-execution",
    variables: {
      automationUrl,
      body: automation[0].name
        ? `Your automation named ${automation[0].name} failed.`
        : "Your automation failed",
    },
    subject: "Urgent - Automation Failed",
  };

  await emailService.sendEmail(emailData);
  for (const email of toEmails) {
    // if leonard is in the list, skip him
    if (email === emailData.to) {
      continue;
    }
    await emailService.sendEmail({
      ...emailData,
      to: email,
    });
  }
};
