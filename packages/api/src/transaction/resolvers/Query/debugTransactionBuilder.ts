import type { QueryResolvers } from "../../../graphql/generated/types.generated";
import { getContractAddress, getProviderOrThrow } from "@fountain/protocol-sdk";
import { ExposedTriggerResolverLib__factory } from "@fountain/solidity";
import { checkResolverTreeArgs } from "@fountain/web3-functions";

export const debugTransactionBuilder: NonNullable<
  QueryResolvers["debugTransactionBuilder"]
> = async (_parent, args, _ctx) => {
  const chainId = args.chainId;
  const provider = getProviderOrThrow(chainId);
  let triggersResult: boolean | undefined;
  let generatedTx;

  if (args.triggersInput) {
    if (args.type === "offchain") {
      triggersResult = await checkResolverTreeArgs(
        args.triggersInput,
        provider,
      );
    } else if (args.type === "onchain") {
      const exposedTriggerResolverAddress = getContractAddress(
        chainId,
        "exposedTriggerResolver",
      );
      const exposedTriggerResolver = ExposedTriggerResolverLib__factory.connect(
        exposedTriggerResolverAddress,
        provider,
      );
      const parsedInputs = JSON.parse(args.triggersInput);

      triggersResult = await exposedTriggerResolver.isValid(parsedInputs, 0);
    }
  }
  // if (args.generateInput) {
  //   generatedTx = await generateTransaction(
  //     args.generateInput.generator,
  //     args.generateInput.args,
  //     provider,
  //   );
  // }
  return {
    triggered: triggersResult,
    generatedTx,
  };
};
