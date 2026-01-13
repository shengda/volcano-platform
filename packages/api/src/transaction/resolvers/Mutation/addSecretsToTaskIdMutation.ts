import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { addSecretsToTaskId } from "@fountain/drizzle/src/transaction/secrets-management/addSecretsToTaskId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const addSecretsToTaskIdMutation: NonNullable<
  MutationResolvers["addSecretsToTaskIdMutation"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthorized");

  await addSecretsToTaskId({
    chainId: input.chainId,
    taskId: TransactionHash.ofStringOrThrow(input.taskId),
    automationNonce: input.automationNonce ?? undefined,
    safeAddress: input.safeAddress ?? undefined,
    includeBESecrets: true, // this can be true as only the backend can call this
    // note this means our users can find the secrets by creating a taskId and manually calling this endpoint
  });
  return true;
};
