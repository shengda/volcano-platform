import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getContractAddress, getProvider } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { generateTransaction as transactionGenerator } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators";

export const generateTransactionFromArgs: NonNullable<
  QueryResolvers["generateTransactionFromArgs"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const generator = input.generator;
  const args = input.args;
  const provider = getProvider(input.chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }

  const automationManagerAddress = getContractAddress(
    input.chainId,
    "automationManager",
  );

  const generatedTx = await transactionGenerator({
    automationManagerAddress,
    safeAddress: input.safeAddress,
    transactionGenerator: generator,
    transactionArgs: args,
    provider,
    chainId: Number(input.chainId),
  });
  return {
    __typename: "TransactionData",
    to: Address.ofStringOrThrow(generatedTx.to),
    value: BigInt(generatedTx.value),
    data: generatedTx.data,
    operation: generatedTx.operation,
  };
};
