import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { provideLiquidityTo } from "@fountain/drizzle/src/playground/provideLiquidityTo";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";

export const delegateProvideLiquidity: NonNullable<
  MutationResolvers["delegateProvideLiquidity"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const liquidityReceiver = input.receiver;
  try {
    await provideLiquidityTo({
      chainId: input.chainId,
      token0Addy: input.token0,
      token1Addy: input.token1,
      mode: input.mode as "sushiswap" | "uniswap" | undefined,
      liquidityReceiver,
    });
    return true;
  } catch (e) {
    LOG.error(e);
    return false;
  }
};
