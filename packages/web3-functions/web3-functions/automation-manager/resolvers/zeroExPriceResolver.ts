import { getZeroExPrice } from "../zero-ex/getZeroEx";
import { ZeroExPriceResolverArgsSchema } from "../zero-ex/types";
import BN from "bignumber.js";
import { compareWithCondition } from "./utils";
import { GelatoSecrets } from "../types";

export const validateZeroExPriceResolver = async ({
  resolverArgs,
  secrets,
}: {
  resolverArgs: string;
  secrets?: GelatoSecrets;
}): Promise<boolean> => {
  const parsedArgs = ZeroExPriceResolverArgsSchema.parse(
    JSON.parse(resolverArgs),
  );

  const zeroExData = await getZeroExPrice(parsedArgs.apiWrapperParams, secrets);
  const triggerPrice = parsedArgs.triggerPrice;

  const adjustedThreshold = new BN(triggerPrice)
    .shiftedBy(-parsedArgs.outputDecimals)
    .toString();

  return compareWithCondition(
    zeroExData.price,
    adjustedThreshold,
    parsedArgs.condition,
  );
};
