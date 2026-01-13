import { ReactNode } from "react";

export enum TransactionStatus {
  REJECTED = "rejected",
  APPROVED = "approved",
  PENDING = "pending",
  OPTIONAL = "optional",
}

export enum TransactionActions {
  CREATE = "created",
  NEED_APPROVAL = "need-approvals",
  REJECT = "rejected",
  EXECUTE = "executed",
  SIGN_OFF = "signed",
  PAUSE = "paused",
  ACTIVATE = "activated",
  CANCEL = "cancel",
  REPLACE = "replace",
}

export type Signer = {
  name: string;
  image?: string;
  walletAddress: string;
};

export type TimelineRow = {
  action: TransactionActions;
  signers: {
    user: Signer;
    status: TransactionStatus;
    createdAt?: Date;
  }[];

  nextSteps?: TransactionActions[];
  metaData?: ReactNode;
};
