import { EmailData, EmailInterface } from "./emailInterface";

export const sentEmails: EmailData[] = [];

export const inMemoryEmailService: EmailInterface = {
  sendEmail(emailData: EmailData) {
    return new Promise((resolve) => {
      sentEmails.push(emailData);
      resolve();
    });
  },
};
