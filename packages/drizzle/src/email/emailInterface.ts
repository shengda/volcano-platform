import { FormattedTransferDetails } from "../notification/interfaces";
import { Email } from "@fountain/common/src/Email";

export type BaseEmailData = Readonly<{
  to: Email;
  subject: string;
}>;

export type InviationEmailData = Readonly<
  BaseEmailData &
    Readonly<{
      template: "organization-invite";
      variables: Readonly<{
        organizationName: string;
        invitedByName: string;
        invitedByEmail: string;
        toEmail: Email;
        acceptUrl: string;
      }>;
    }>
>;

export type InvitationAccessListEmailData = Readonly<
  BaseEmailData &
    Readonly<{
      template: "new-organization-access-list";
      variables: Readonly<{
        name: string;
        email: Email;
        acceptUrl: string;
      }>;
    }>
>;

export type TransactionExecutionEmailData = Readonly<
  BaseEmailData &
    Readonly<{
      template: "tx-execution-notification";
      variables: Readonly<{
        timestampText: string;
        gasFee: string;
        outgoingTransfers: FormattedTransferDetails[];
        incomingTransfers: FormattedTransferDetails[];
        automationUrl: string;
      }>;
    }>
>;

export type GelatoUsageEmailData = Readonly<
  BaseEmailData &
    Readonly<{
      template: "gelato-usage";
      variables: Readonly<{
        sumComputeUnits: number;
      }>;
    }>
>;

export type GelatoFailedExecutionEmailData = Readonly<
  BaseEmailData &
    Readonly<{
      template: "gelato-failed-execution";
      variables: Readonly<{
        automationUrl: string;
        body: string;
      }>;
    }>
>;

export type EmailData = Readonly<
  | InviationEmailData
  | InvitationAccessListEmailData
  | TransactionExecutionEmailData
  | GelatoUsageEmailData
  | GelatoFailedExecutionEmailData
>;

export interface EmailInterface {
  sendEmail: (emailData: EmailData) => Promise<void>;
}

interface ResponseBody {
  errors: unknown;
}

interface ErrorResponse {
  body: ResponseBody;
}
export interface SendGridCustomError {
  response: ErrorResponse;
}
