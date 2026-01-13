import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  // get PolicyManager address from deployments
  const policyManagerDeployment = await deployments.get("PolicyManager");

  await deploy("SpendingLimitPolicy", {
    from: deployer,
    args: [policyManagerDeployment.address],
    log: true,
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeploySpendingLimitPolicy"];
