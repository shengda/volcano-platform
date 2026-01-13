import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { AutomationManager__factory } from "../typechain-types";
import { ethers } from "hardhat";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  // Gelato Automate contract address
  const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";

  const secretSigner = "0xa7197dc88960e461F777Bf90bC695B2e15FA6138";
  const automationSigner = "0xa7197dc88960e461F777Bf90bC695B2e15FA6138";
  const owner = "0x4F0bbCA025567A764C70E8807fdF7c6c1F36FbE0";
  const AutomationManagerFactory =
    await ethers.getContractFactory("AutomationManager");

  // Estimate deployment gas
  const deploymentGas = await ethers.provider.estimateGas(
    await AutomationManagerFactory.getDeployTransaction(
      AUTOMATE_ADDRESS,
      secretSigner,
      automationSigner,
      owner,
    ),
  );
  console.log("deploymentGas", deploymentGas);
  await deploy("AutomationManager", {
    from: deployer,
    args: [AUTOMATE_ADDRESS, secretSigner, automationSigner, owner],
    log: true,
    gasLimit: 19208729, // Increase gas limit
    skipIfAlreadyDeployed: true,
  });
};

export default func;
func.tags = ["DeployAutomationManager"];
