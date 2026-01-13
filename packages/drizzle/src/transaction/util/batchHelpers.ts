import { PoliciesAndApprovalsRequired } from "./types";

export const findBestPolicyFromBatchList = (
  allPoliciesAndApprovalsRequired: Readonly<PoliciesAndApprovalsRequired[]>[],
) => {
  if (!allPoliciesAndApprovalsRequired.length) {
    return undefined;
  }

  const intersectionOfPoliciesAndApprovalsRequired = [
    ...allPoliciesAndApprovalsRequired.reduce(
      (acc, policiesAndApprovalsRequired) => {
        return acc
          .map((policy) => {
            const matchingPolicy = policiesAndApprovalsRequired.find(
              (otherPolicy) =>
                policy.recommendedPolicy.groupId ===
                otherPolicy.recommendedPolicy.groupId,
            );

            // If a matching policy exists, choose the one with higher confirmationsRequired
            if (matchingPolicy) {
              return Number(matchingPolicy.confirmationsRequired) >
                Number(policy.confirmationsRequired)
                ? matchingPolicy
                : policy;
            }
            return null; // Keep only matching policies
          })
          .filter(Boolean)
          .map((res) => res!);
      },
    ),
  ];

  return intersectionOfPoliciesAndApprovalsRequired.sort((a, b) => {
    return Number(a.confirmationsRequired - b.confirmationsRequired);
  });
};
