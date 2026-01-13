import { Email } from "@fountain/common/src/Email";
import { getEmailService } from "@fountain/drizzle/src/email";
import { GelatoUsageEmailData } from "@fountain/drizzle/src/email/emailInterface";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { AUTOMATION_MANAGER_ADDRESS } from "@fountain/protocol-sdk/src/networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { Request, Response } from "express";

export const onCheckGelatoUsageReq = async (_req: Request, res: Response) => {
  const data = await getGelatoUsage(AUTOMATION_MANAGER_ADDRESS);
  await sendGelatoUsageEmail(data.runs.sumComputeUnits);
  res.status(200).send();
};

const getGelatoUsage = async (automationManagerAddress: Address) => {
  const results = await fetch(
    `https://api.gelato.digital/automate/users/users/${automationManagerAddress}/web3-function-runs`,
  );
  if (!results.ok) {
    try {
      LOG.error("Error fetching gelato usage", await results.json());
    } catch (e) {
      //
    }
    throw new Error("Error fetching gelato usage");
  }
  return await results.json();
};

const sendGelatoUsageEmail = async (sumComputeUnits: number) => {
  const emailService = getEmailService();
  const emailData: GelatoUsageEmailData = {
    to: Email.ofStringOrThrow("leo@fountainplatform.com"),
    template: "gelato-usage",
    variables: {
      sumComputeUnits: sumComputeUnits,
    },
    subject: `Gelato Usage: ${sumComputeUnits}`,
  };
  await emailService.sendEmail(emailData);
};
