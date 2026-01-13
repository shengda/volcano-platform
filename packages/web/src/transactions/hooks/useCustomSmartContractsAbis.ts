import { graphql } from "../../gql";
import {
  CustomAbi,
  SmartContractsAbisQuery,
} from "../../gql/generated/graphql";
import { useQuery } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { useParams } from "react-router-dom";

export type CustomAbiType = SmartContractsAbisQuery["customAbis"][number];

export function useCustomSmartContractsAbis(
  chainId: ChainId | undefined,
  forceSkip?: boolean,
) {
  const { orgId } = useParams();
  return useQuery(SMART_CONTRACTS_ABIS_DOC, {
    skip: !orgId || forceSkip || !chainId,
    variables: {
      chainId: chainId!,
      organizationId: orgId ?? "",
    },
  });
}

export function useCustomSmartContractsAbisByAddress(
  chainId: ChainId | undefined,
  forceSkip?: boolean,
) {
  const { data: existingAbisDataResult, ...rest } = useCustomSmartContractsAbis(
    chainId,
    forceSkip,
  );
  const existingAbis = existingAbisDataResult?.customAbis?.reduce<
    Record<Address, CustomAbi>
  >((acc, abi) => {
    if (abi.contractAddress) {
      acc[abi.contractAddress] = abi;
    }
    return acc;
  }, {});
  return {
    existingAbis,
    ...rest,
  };
}

export const SMART_CONTRACTS_ABIS_DOC = graphql(`
  query SmartContractsAbis(
    $chainId: ChainId!
    $organizationId: OrganizationId!
  ) {
    customAbis(chainId: $chainId, organizationId: $organizationId) {
      id
      abi
      chainId
      contractAddress
      name
    }
  }
`);
