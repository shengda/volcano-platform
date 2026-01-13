import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer, weth } = await getNamedAccounts();

  const uniswapV2Factory = "0xc9f18c25Cfca2975d6eD18Fc63962EBd1083e978";

  await deploy("TestUniswapV2Router", {
    from: deployer,
    args: [uniswapV2Factory, weth],
    log: true,
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeployTestUniswapV2Router"];
