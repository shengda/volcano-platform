import { PolicyRules } from "@fountain/protocol-sdk";

export type PoliciesAndApprovalsRequired = {
  recommendedPolicy: PolicyRules;
  confirmationsRequired: bigint;
};
