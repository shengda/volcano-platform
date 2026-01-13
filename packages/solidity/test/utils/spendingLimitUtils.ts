import { execSafeTx } from "../..";
import { SpendingLimitStruct } from "../../typechain-types/contracts/test/ExposedTestSpendingLimitPolicy";
import { ContractContext } from "./deploy";
import { setupPolicyAndSafe } from "./policy";

export const updateSpendingLimits = async (
  setup: Awaited<ReturnType<typeof setupPolicyAndSafe>>,
  token: string,
  spendingLimits: SpendingLimitStruct[],
  targets: string[],
  context: ContractContext,
) => {
  const policyAddress = await context.spendingLimitPolicy.getAddress();
  const functionDataAddSpendingLimits =
    context.spendingLimitPolicy.interface.encodeFunctionData(
      "addSpendingLimits",
      [setup.groupId, token, spendingLimits],
    );
  // Executing spending limits
  await execSafeTx(
    setup.safe,
    setup.owners,
    policyAddress,
    0,
    functionDataAddSpendingLimits,
  );

  const functionDataAddDestination =
    context.spendingLimitPolicy.interface.encodeFunctionData(
      "addDestinations",
      [setup.groupId, token, targets],
    );

  await execSafeTx(
    setup.safe,
    setup.owners,
    policyAddress,
    0,
    functionDataAddDestination,
  );
};
