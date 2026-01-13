import { Provider } from "ethers";
import { StaticJsonRpcProvider } from "@ethersproject/providers";
import { HealthFactorSchema } from "./types";
import { compareWithCondition } from "./utils";
import { getHealthFactor } from "../utils";

export const validateHealthFactor = async (
  rawResolverArgs: string,
  provider: StaticJsonRpcProvider | Provider,
) => {
  const parsedArgs = HealthFactorSchema.parse(JSON.parse(rawResolverArgs));

  const { parsedHealthFactor } = await getHealthFactor({
    lendingPoolAddress: parsedArgs.lendingPoolAddress,
    userAddress: parsedArgs.target,
    provider,
  });

  const result = compareWithCondition(
    parsedHealthFactor,
    parsedArgs.healthFactor,
    parsedArgs.condition,
  );

  return result;
};
