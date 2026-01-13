import { config } from "../../config";
import { getSafeIntents } from "../../transaction/database/getTransactions";
import { requireNotNullish } from "@fountain/common/src/Undefined";

const frontendBaseUrl = config("url.frontend");

export const getSafeIntentUrl = async ({
  safeIntentHash,
  safeOrgId,
}: {
  safeIntentHash: string;
  safeOrgId: string;
}) => {
  const intents = await getSafeIntents({ safeIntentHash });

  const intent = requireNotNullish(intents?.[0]);

  return new URL(
    `organization/${safeOrgId}/safeintent/${intent.id}`,
    frontendBaseUrl,
  ).toString();
};
