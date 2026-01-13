import { AbiCoder, ethers, Signer } from "ethers";
import { DomainData } from "../transactions";

import {
  EIP712TxTypes,
  generateDomainSeparatorHash,
  getContractAddress,
  getEip712TxTypes,
  StaticIntentSafeIntent,
  OperationType,
} from "..";
import { ChainId } from "../types/ChainId";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

// mapped off of IntentActionManager.SafeIntent from solidity
export const SAFE_INTENT_TYPEHASH = ethers.keccak256(
  ethers.toUtf8Bytes(
    "SafeIntent(address to,uint256 value,bytes data,uint8 operation,address safe,uint16 maxExecutions,bytes32 nonce,uint256 deadline)",
  ),
);

export const generateSafeIntentTxHash = (
  domain: DomainData,
  data: StaticIntentSafeIntent,
) => {
  const basesafeIntentHash = ethers.keccak256(
    defaultAbiCoder.encode(
      [
        "bytes32",
        "address",
        "uint256",
        "bytes32",
        "uint8",
        "address",
        "uint16",
        "bytes32",
        "uint256",
      ],
      [
        SAFE_INTENT_TYPEHASH,
        data.to,
        data.value,
        ethers.keccak256(data.data),
        data.operation,
        data.safe,
        data.maxExecutions,
        data.nonce,
        Number(data.deadline),
      ],
    ),
  );

  const domainSeparatorHash = generateDomainSeparatorHash(domain);

  const safeIntentData = ethers.solidityPacked(
    ["bytes1", "bytes1", "bytes32", "bytes32"],
    ["0x19", "0x01", domainSeparatorHash, basesafeIntentHash],
  );

  return ethers.keccak256(safeIntentData);
};

interface SafeIntentTypedData {
  types: EIP712TxTypes;
  domain: {
    chainId: ChainId;
    verifyingContract: string;
  };
  primaryType: "safeIntent";
  message: {
    to: string;
    value: string;
    data: string;
    operation: OperationType;
    safe: string;
    maxExecutions: string;
    nonce: string;
    deadline: string;
  };
}

export const generateSafeIntentTypedData = (
  domain: DomainData,
  data: StaticIntentSafeIntent,
): SafeIntentTypedData => {
  return {
    types: getEip712TxTypes(),
    domain: {
      chainId: ChainId.ofStringOrThrow(domain.chainId),
      verifyingContract: domain.verifyingContract,
    },
    primaryType: "safeIntent",
    message: {
      to: data.to,
      value: data.value,
      data: data.data,
      operation: data.operation,
      safe: data.safe,
      maxExecutions: data.maxExecutions.toString(),
      nonce: data.nonce,
      deadline: data.deadline.toString(),
    },
  };
};

export const signSafeIntent = async ({
  chainId,
  signer,
  safeIntent,
}: {
  chainId: ChainId;
  signer: Signer;
  safeIntent: StaticIntentSafeIntent;
}) => {
  const domain = {
    chainId: chainId,
    verifyingContract: getContractAddress(chainId, "intentActionManager"),
  };
  const typedData = generateSafeIntentTypedData(domain, safeIntent);
  return await signer.signTypedData(
    typedData.domain,
    { SafeIntent: typedData.types.SafeIntent },
    typedData.message,
  );
};
