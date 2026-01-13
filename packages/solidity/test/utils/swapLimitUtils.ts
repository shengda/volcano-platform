import { execSafeTx } from "../..";
import { SwapLimitStruct } from "../../typechain-types/contracts/core/policies/SwapLimitPolicy";
import { ContractContext } from "./deploy";
import { setupPolicyAndSafe } from "./policy";

export const updateSwapLimits = async (
  setup: Awaited<ReturnType<typeof setupPolicyAndSafe>>,
  token: string,
  swapLimits: SwapLimitStruct[],
  context: ContractContext,
) => {
  const policyAddress = await context.swapLimitPolicy.getAddress();
  const functionDataAddSpendingLimits =
    context.swapLimitPolicy.interface.encodeFunctionData("addSwapLimits", [
      setup.groupId,
      token,
      swapLimits,
    ]);
  console.log(
    `Executing update swap limits for group id: ${setup.groupId}, token: ${token}`,
  );
  // Executing spending limits
  await execSafeTx(
    setup.safe,
    setup.owners,
    policyAddress,
    0,
    functionDataAddSpendingLimits,
  );
};
