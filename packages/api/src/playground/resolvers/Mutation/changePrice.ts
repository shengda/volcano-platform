import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { setPrice } from "@fountain/drizzle/src/playground/setPrice";

export const changePrice: NonNullable<
  MutationResolvers["changePrice"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  try {
    await setPrice({
      chainId: input.chainId,
      token0Addy: input.token0,
      token1Addy: input.token1,
      targetPrice: input.newPrice,
      mode: input.mode as "sushiswap" | "uniswap" | undefined,
    });
    return true;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    return false;
  }
};
