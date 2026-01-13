import { config } from "../../config";
import { getEmailService } from "../../email";
import { EmailData } from "../../email/emailInterface";
import { Email } from "@fountain/common/src/Email";

const frontendConfig = config("url.frontend");

type Data = {
  organizationName: string;
  toEmail: Email;
  id: string;
  invitedBy: {
    email: string;
    name: string;
  };
};
export const sendOrgInvitationEmail = async ({
  toEmail,
  organizationName,
  id,
  invitedBy,
}: Data) => {
  // We need to get the email service here so that we can toggle the real email service on or off in our tests.
  const emailService = getEmailService();
  // Usage example
  const emailData: EmailData = {
    to: toEmail,
    template: "organization-invite",
    variables: {
      organizationName: organizationName,
      invitedByEmail: invitedBy?.email,
      invitedByName: invitedBy?.name,
      toEmail: toEmail,
      acceptUrl: new URL(
        `onboarding?inviteId=${id}`,
        frontendConfig,
      ).toString(),
    },
    subject: `You have been invited to join ${organizationName}`,
  };
  await emailService.sendEmail(emailData);
};
