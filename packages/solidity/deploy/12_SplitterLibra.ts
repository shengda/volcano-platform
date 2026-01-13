import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  await deploy("SplitterLibra", {
    from: deployer,
    args: ["0x5531f36574622daa8e8AE2d52CC207C41CBc20DA"],
    log: true,
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeploySplitterLibra"];
