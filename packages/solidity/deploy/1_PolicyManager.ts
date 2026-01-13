import { upgrades, deployments, ethers } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployProxy } = upgrades;
  const { save } = deployments;

  const owner = "0x4F0bbCA025567A764C70E8807fdF7c6c1F36FbE0";
  const policyManager = await ethers.getContractFactory("PolicyManager");
  const deployment = await deployProxy(policyManager, [owner]);

  await save("PolicyManager", {
    address: await deployment.getAddress(),
    abi: (await deployments.getArtifact("PolicyManager")).abi,
  });
};

export default func;
func.tags = ["DeployPolicyManager"];
