import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getGelatoCheckResults } from "@fountain/drizzle/src/automations/database/getGelatoCheckResults";

export const getGelatoChecks: NonNullable<
  QueryResolvers["getGelatoChecks"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const { chainId, taskId } = input;
  const checks = await getGelatoCheckResults({
    chainId,
    taskId,
  });

  return checks.map((check) => ({
    ...check,
    eventName:
      check.canExec && check.errorMessage ? "FailedExecution" : "TriggerCheck",
    // format this the way blockTimestamps from onchain are formatted
    blockTimestamp: (check.createdAt.getTime() / 1000).toFixed(0),
  }));
};
