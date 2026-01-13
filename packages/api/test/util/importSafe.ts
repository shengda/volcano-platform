import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { isNullish } from "@fountain/common/src/Undefined";
import { OrganizationId } from "@fountain/drizzle";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

const API = buildYogaExecutor();

const IMPORT_SAFE = graphql(`
  mutation ImportSafe($input: ImportSafeInput!) {
    importSafe(input: $input) {
      safeId
      organizationId
      name
      safeAddress
      chainId
    }
  }
`);

export const importSafe = async (
  organizationId: OrganizationId,
  name: string,
  address: Address,
  chainId: ChainId,
) => {
  const safeResult = await API({
    document: IMPORT_SAFE,
    variables: {
      input: {
        organizationId,
        name,
        address,
        chainId,
      },
    },
  });
  assertSingleValue(safeResult);
  if (isNullish(safeResult.data)) {
    throw new Error(
      `Safe import was unsuccessful!: ${JSON.stringify(safeResult)}`,
    );
  }
  return safeResult.data;
};
