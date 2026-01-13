import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { sendSomeOwnedCoin } from "@fountain/drizzle/src/playground/sendSomeCoin";
import { getProviderOrThrow } from "@fountain/protocol-sdk";
import { MintableERC20__factory } from "@fountain/solidity";
import BN from "bignumber.js";

export const sendSomeCoin: NonNullable<
  MutationResolvers["sendSomeCoin"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const provider = getProviderOrThrow(input.chainId);
  const token = MintableERC20__factory.connect(input.token, provider);
  const decimals = Number(await token.decimals());
  const amountDecimalsAdjusted = new BN(input.rawAmount).shiftedBy(decimals);
  await sendSomeOwnedCoin({
    receiverAddress: input.receiver,
    ownedCoin: input.token,
    amount: amountDecimalsAdjusted.toString(),
    provider: getProviderOrThrow(input.chainId),
  });
  return true;
};
