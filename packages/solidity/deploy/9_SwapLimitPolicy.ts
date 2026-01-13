import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  // get PolicyManager address from deployments
  const policyManagerDeployment = await deployments.get("PolicyManager");

  /* NOTE: This is the 0x exchange proxy address that routes all trades
   * Networks: Mainnet, Sepolia, Polygon, BSC, Celo, Avalanche, Arbitrum, Base
   * Optimism and Fantom have different address
   * https://0x.org/docs/1.0/introduction/0x-cheat-sheet#exchange-proxy-addresses
   */
  const exchangeProxyAddress = "0xdef1c0ded9bec7f1a1670819833240f027b25eff";

  await deploy("SwapLimitPolicy", {
    from: deployer,
    args: [policyManagerDeployment.address, exchangeProxyAddress],
    log: true,
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeploySwapLimitPolicy"];
