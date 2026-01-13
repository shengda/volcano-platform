import {
  CheckAlreadyHasSecretsArgs,
  CheckAlreadyHasSecretsArgsSchema,
} from "./types";
import { getProviderOrThrow } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
// import * as dotenv from "dotenv";
import { Wallet } from "ethers";
import { Request, Response } from "express";
// import { resolve } from "path";
import { SiweMessage } from "siwe";

// Load .env file from the packages/rest directory
// dotenv.config({ path: resolve(__dirname, "../../.env") });

export const onCheckAlreadyHasSecretsReq = async (
  req: Request,
  res: Response,
) => {
  const { taskId, chainId, automationManagerAddress } =
    CheckAlreadyHasSecretsArgsSchema.parse(req.body);
  const alreadyHas = await logAlreadyHasSecrets({
    taskId,
    chainId,
    automationManagerAddress,
  });

  res.send(alreadyHas);
};

export const logAlreadyHasSecrets = async ({
  taskId,
  chainId,
  automationManagerAddress,
}: CheckAlreadyHasSecretsArgs) => {
  const castedChainId = ChainId.ofIntOrThrow(BigInt(chainId));
  const privateKey = process.env.SECRET_SIGNER_KEY;

  if (!privateKey) {
    throw new Error("No secret managing secret key");
  }
  const provider = getProviderOrThrow(castedChainId);
  const signer = new Wallet(privateKey, provider);

  const domain = "app.gelato.network";

  // Construct the SIWE message using the provided information
  const siweMessage = new SiweMessage({
    domain,
    statement: "Gelato Web3Functions",
    uri: `https://${domain}/`,
    address: automationManagerAddress,
    version: "1",
    chainId: Number(chainId),
    expirationTime: new Date(Date.now() + 600_000).toISOString(),
  });

  const message = siweMessage.prepareMessage();
  const signature = await signer.signMessage(message);

  const authToken = Buffer.from(
    JSON.stringify({ message, signature }),
  ).toString("base64");

  const existingKeys = await fetchExistingApiKeys({
    contractAddress: automationManagerAddress,
    chainId: castedChainId,
    taskId,
    authToken,
  });

  return Object.keys(existingKeys).length > 0;
};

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
