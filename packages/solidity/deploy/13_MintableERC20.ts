import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  const name = "Evil Coin";
  const symbol = "ECOIN";

  await deploy("MintableERC20", {
    from: deployer,
    args: [[deployer], ["10000000000000"], name, symbol, 18, deployer],
    log: true,
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeployMintableERC20"];
