import { config } from "../../config";
import { getEmailService } from "../../email";
import { EmailData } from "../../email/emailInterface";
import { Email } from "@fountain/common/src/Email";

const frontendConfig = config("url.frontend");

export const sendAccessListInvitationEmail = async (
  fullName: string,
  toEmail: Email,
) => {
  const emailService = getEmailService();

  const emailData: EmailData = {
    to: toEmail,
    variables: {
      name: fullName,
      email: toEmail,
      acceptUrl: new URL("onboarding", frontendConfig).toString(),
    },
    subject: "You have been invited to create your organization on Fountain",
    template: "new-organization-access-list",
  };
  await emailService.sendEmail(emailData);
};
