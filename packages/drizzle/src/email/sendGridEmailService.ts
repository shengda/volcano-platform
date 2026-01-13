import { config } from "../config";
import {
  EmailData,
  EmailInterface,
  SendGridCustomError,
} from "./emailInterface";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import sgMail from "@sendgrid/mail";
import { readFileSync } from "fs";
import nunjucks from "nunjucks";
import path from "path";

const apiKey = config("email.sendgrid.apiKey");

if (apiKey && apiKey.length > 0) {
  sgMail.setApiKey(apiKey);
} else {
  LOG.error(
    `Forgot to add api key to environment variables. Emails will begin failing`,
  );
}

nunjucks.configure(path.join(__dirname, "./templates/"), { autoescape: true });

export const sendGridEmailService: EmailInterface = {
  async sendEmail(emailData: EmailData) {
    try {
      const templatePath = path.join(__dirname, "./templates/");
      const html = readFileSync(
        path.join(templatePath, `${emailData.template}.html`),
        "utf-8",
      );
      // it is important to send a text-only version of your email in addition to html
      // to increase legitimacy in the view of spam filters
      const txt = readFileSync(
        path.join(templatePath, `${emailData.template}.txt`),
        "utf-8",
      );

      // replace placeholders with actual values
      const htmlWithPlaceholders = nunjucks.renderString(
        html,
        emailData.variables,
      );

      const txtWithPlaceholders = nunjucks.renderString(
        txt,
        emailData.variables,
      );

      // we could use SendGrid's dynamic templates, but it is probably better to keep the html in the repo
      const msg = {
        to: emailData.to,
        from: "Fountain <support@fountainplatform.com>",
        subject: emailData.subject,
        html: htmlWithPlaceholders,
        txt: txtWithPlaceholders,
      };
      // Send the email using SendGrid
      await sgMail.send(msg);
    } catch (error: unknown) {
      const err = error as SendGridCustomError;
      if (err.response && err.response.body && err.response.body.errors) {
        LOG.error(
          `Detailed error message from sendgrid: ${JSON.stringify(
            err.response.body.errors,
          )}`,
        );
      }
      throw error;
    }
  },
};
