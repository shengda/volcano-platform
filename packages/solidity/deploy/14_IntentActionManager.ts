import { deployments, upgrades } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { getNamedAccounts, ethers } = hre;
  const { deployProxy } = upgrades;

  const owner = "0x567a074215802DbDCe556050a463A42e90C796fa";

  const { save } = deployments;
  const intentActionManager = await ethers.getContractFactory(
    "IntentActionManager",
  );

  const deployment = await deployProxy(intentActionManager, [owner]);
  await save("IntentActionManager", {
    address: await deployment.getAddress(),
    abi: (await deployments.getArtifact("IntentActionManager")).abi,
  });
};

export default func;
func.tags = ["DeployIntentActionManager"];
