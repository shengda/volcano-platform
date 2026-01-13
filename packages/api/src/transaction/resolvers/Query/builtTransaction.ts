import { StartAutomationTransactionMapper } from "../../schema.mappers";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getSafeIntentByIdGQL } from "./safeIntent";
import { getTransactionByIdGQL } from "./transaction";
import { FountainId } from "@fountain/common/src/FountainId";
import {
  safeIntentIdPrefix,
  startAutomationTransactionIdPrefix,
} from "@fountain/drizzle";

export const builtTransaction: NonNullable<
  QueryResolvers["builtTransaction"]
> = async (_parent, { id }, { authInfo }) => {
  /* Implement Query.builtTransaction resolver logic here */
  if (!authInfo?.user) {
    throw new Error("User not authenticated");
  }

  if (FountainId.isFountainId(startAutomationTransactionIdPrefix, id)) {
    return (await getTransactionByIdGQL(
      id,
      authInfo,
    )) as StartAutomationTransactionMapper;
  } else if (FountainId.isFountainId(safeIntentIdPrefix, id)) {
    return await getSafeIntentByIdGQL(id);
  } else {
    throw new Error("Invalid transaction id");
  }
};
