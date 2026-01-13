/* eslint-disable no-console */
import { ethers } from "hardhat";
import { ChainId } from "../src/types/ChainId";
import { getContractAddress } from "../src/addresses";
import { Wallet } from "ethers";
import { SiweMessage } from "siwe";
import { Address } from "../src/types/Address";
import { TransactionHash } from "../src/types/TransactionHash";

async function main(taskId) {
  const network = await ethers.provider.getNetwork();
  const chainId = network.chainId;
  // TODO how to pass this in / where to store it
  const privateKey = process.env.AUTOMATION_MANAGER_DEPLOYER;
  if (!privateKey) {
    throw new Error("No secret managing secret key");
  }

  const signer = new Wallet(privateKey, ethers.provider);

  const domain = "app.gelato.network";

  const contractAddress = getContractAddress(
    ChainId.ofIntOrThrow(chainId),
    "automationManager",
  );

  // Construct the SIWE message using the provided information
  const siweMessage = new SiweMessage({
    domain,
    statement: "Gelato Web3Functions",
    uri: `https://${domain}/`,
    address: contractAddress,
    version: "1",
    chainId: Number(chainId),
    expirationTime: new Date(Date.now() + 600_000).toISOString(),
  });

  const message = siweMessage.prepareMessage();
  const signature = await signer.signMessage(message);

  const authToken = Buffer.from(
    JSON.stringify({ message, signature }),
  ).toString("base64");

  console.log(
    await fetchExistingApiKeys({
      contractAddress,
      chainId: ChainId.ofIntOrThrow(chainId),
      taskId,
      authToken,
    }),
  );
}

const fetchExistingApiKeys = async ({
  contractAddress,
  chainId,
  taskId,
  authToken,
}: {
  contractAddress: Address;
  chainId: ChainId;
  taskId: TransactionHash;
  authToken: string;
}) => {
  const existingKeys = await fetch(
    `https://api.gelato.digital/automate/users/users/${contractAddress}/secrets/${chainId}/${taskId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    },
  );
  if (!existingKeys.ok) {
    throw new Error("Error fetching existing keys");
  }
  return await existingKeys.json();
};

main("0x68c38b4652c3340b46bfa5454730041b6477261902eb8cd2fd82c24cb41d73dc");
