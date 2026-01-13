/* eslint-disable no-console */
import { GenerateTransactionInput } from "../../gql/generated/graphql";
import { CreateAutomationRequest } from "../types";
import { ApolloClient, gql } from "@apollo/client";
import { encodeOnChainTriggerResolver } from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { SIMPLE_TRANSACTION_GENERATOR } from "@fountain/web3-functions/web3-functions/automation-manager/transaction-generators/types";
import { toast } from "sonner";

export const DEBUG_TX_BUILDER_QUERY = gql`
  query DebugTxBuilder(
    $generateInput: GenerateTransactionInput
    $type: AutomationType!
    $triggersInput: String
    $chainId: ChainId!
  ) {
    debugTransactionBuilder(
      chainId: $chainId
      type: $type
      triggersInput: $triggersInput
      generateInput: $generateInput
    ) {
      triggered
      generatedTx {
        to
        value
        data
        operation
      }
    }
  }
`;

// TODO:
// on chain tasks
// off chain tasks

export const debugTransactionBuilder = async ({
  safeAddress,
  automationRequest,
  chainId,
  client,
}: {
  automationRequest: CreateAutomationRequest;
  safeAddress: Address;
  chainId: ChainId;
  client: ApolloClient<object>;
}) => {
  // here we actually want to validate this calls the web3 function

  let triggersInput: string | undefined;
  let generateInput: GenerateTransactionInput;

  if (automationRequest.type === "offchain") {
    triggersInput = JSON.stringify(automationRequest.data.resolverTreeArgs);
    generateInput = {
      safeAddress: safeAddress,
      generator: automationRequest.data.transactionGenerator,
      chainId: chainId,
      args: automationRequest.data.transactionArgs,
    };
  } else {
    triggersInput = JSON.stringify(
      encodeOnChainTriggerResolver(automationRequest.data.triggerResolverTree),
    );
    generateInput = {
      safeAddress: safeAddress,
      generator: SIMPLE_TRANSACTION_GENERATOR,
      chainId: chainId,
      args: JSON.stringify(automationRequest.data.transaction), // probably not a json? maybe it is
    };
  }

  const { data } = await client.query({
    query: DEBUG_TX_BUILDER_QUERY,
    variables: {
      generateInput,
      triggersInput,
      chainId,
      type: automationRequest.type,
    },
    fetchPolicy: "network-only",
  });
  console.log("Resulting debug info");
  console.log(data.debugTransactionBuilder);

  toast.success("Check console tab for debug info");
};
