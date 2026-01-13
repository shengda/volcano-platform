import { AbiCoder, Signer, ethers, verifyTypedData } from "ethers";
import { DomainData, DelegateTxData } from "../transactions";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import { getContractAddress } from "..";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

export const DELEGATE_TX_TYPEHASH = ethers.keccak256(
  ethers.toUtf8Bytes(
    "DelegateTx(address safe,address delegate,bytes32 groupId,address to,uint256 value,bytes data,uint8 operation,uint256 transactionIndex)",
  ),
);

export const DOMAIN_SEPARATOR_TYPEHASH = ethers.keccak256(
  ethers.toUtf8Bytes("EIP712Domain(uint256 chainId,address verifyingContract)"),
);

export const generateDomainSeparatorHash = (domain: DomainData) => {
  return ethers.keccak256(
    defaultAbiCoder.encode(
      ["bytes32", "uint256", "address"],
      [DOMAIN_SEPARATOR_TYPEHASH, domain.chainId, domain.verifyingContract],
    ),
  );
};

export const generateDelegateTxHash = (
  domain: DomainData,
  data: DelegateTxData,
) => {
  const baseDelegateTxHash = ethers.keccak256(
    defaultAbiCoder.encode(
      [
        "bytes32",
        "address",
        "address",
        "bytes32",
        "address",
        "uint256",
        "bytes32",
        "uint8",
        "uint256",
      ],
      [
        DELEGATE_TX_TYPEHASH,
        data.safe,
        data.delegate,
        data.groupId,
        data.to,
        data.value,
        ethers.keccak256(data.data),
        data.operation,
        data.transactionIndex,
      ],
    ),
  );

  const domainSeparatorHash = generateDomainSeparatorHash(domain);

  const delegateTxData = ethers.solidityPacked(
    ["bytes1", "bytes1", "bytes32", "bytes32"],
    ["0x19", "0x01", domainSeparatorHash, baseDelegateTxHash],
  );

  return ethers.keccak256(delegateTxData);
};

export const signDelegateTx = async ({
  chainId,
  signer,
  delegateTx,
}: {
  chainId: ChainId;
  signer: Signer;
  delegateTx: DelegateTxData;
}) => {
  const domain = {
    chainId: chainId,
    verifyingContract: getContractAddress(chainId, "policyManager"),
  };
  const typedData = generateDelegateTxTypedData(domain, delegateTx);
  return signer.signTypedData(
    typedData.domain,
    { DelegateTx: typedData.types.DelegateTx },
    typedData.message,
  );
};

export const verifyDelegateTxSignature = ({
  chainId,
  signerAddress,
  signature,
  delegateTx,
}: {
  chainId: ChainId;
  signerAddress: Address;
  signature: string;
  delegateTx: DelegateTxData;
}) => {
  const domain = {
    chainId: chainId,
    verifyingContract: getContractAddress(chainId, "policyManager"),
  };
  const typedData = generateDelegateTxTypedData(domain, delegateTx);

  const signer = verifyTypedData(
    typedData.domain,
    { DelegateTx: typedData.types.DelegateTx },
    typedData.message,
    signature,
  );

  return signer.toLowerCase() === signerAddress.toLowerCase();
};

export interface EIP712TxTypes {
  EIP712Domain: {
    type: string;
    name: string;
  }[];
  DelegateTx: {
    type: string;
    name: string;
  }[];
  SafeIntent: {
    type: string;
    name: string;
  }[];
}

export enum OperationType {
  Call,
  DelegateCall,
}

interface DelegateTxTypedData {
  types: EIP712TxTypes;
  domain: {
    chainId: ChainId;
    verifyingContract: string;
  };
  primaryType: "DelegateTx";
  message: {
    safe: string;
    delegate: string;
    groupId: string;
    to: string;
    value: string;
    data: string;
    operation: OperationType;
    transactionIndex: string;
  };
}

export const getEip712TxTypes = (): EIP712TxTypes => {
  return {
    EIP712Domain: [
      {
        type: "uint256",
        name: "chainId",
      },
      {
        type: "address",
        name: "verifyingContract",
      },
    ],
    DelegateTx: [
      {
        type: "address",
        name: "safe",
      },
      {
        type: "address",
        name: "delegate",
      },
      {
        type: "bytes32",
        name: "groupId",
      },
      {
        type: "address",
        name: "to",
      },
      {
        type: "uint256",
        name: "value",
      },
      {
        type: "bytes",
        name: "data",
      },
      {
        type: "uint8",
        name: "operation",
      },
      {
        type: "uint256",
        name: "transactionIndex",
      },
    ],
    SafeIntent: [
      {
        type: "address",
        name: "to",
      },
      {
        type: "uint256",
        name: "value",
      },
      {
        type: "bytes", // TODO, bytes32?
        name: "data",
      },
      {
        type: "uint8",
        name: "operation",
      },
      {
        type: "address",
        name: "safe",
      },
      {
        type: "uint16",
        name: "maxExecutions",
      },
      {
        type: "bytes32",
        name: "nonce",
      },
      {
        type: "uint256",
        name: "deadline",
      },
    ],
  };
};

export const generateDelegateTxTypedData = (
  domain: DomainData,
  data: DelegateTxData,
): DelegateTxTypedData => {
  return {
    types: getEip712TxTypes(),
    domain: {
      chainId: ChainId.ofStringOrThrow(domain.chainId),
      verifyingContract: domain.verifyingContract,
    },
    primaryType: "DelegateTx",
    message: {
      safe: data.safe,
      delegate: data.delegate,
      groupId: data.groupId,
      to: data.to,
      value: data.value,
      data: data.data,
      operation: data.operation,
      transactionIndex: data.transactionIndex,
    },
  };
};
