import { ethers } from "hardhat";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export const generateErc20TransferData = (to: string, amountWei: number) => {
  const types = ["address", "uint256"];
  const values = [to, amountWei.toString()];
  const encodedParameters = defaultAbiCoder.encode(types, values);

  // Function signature for `transfer(address,uint256)`
  const functionSignature = ethers
    .id("transfer(address,uint256)")
    .substring(0, 10);

  // Concatenate function signature with encoded parameters to form the call data
  const callData = functionSignature + encodedParameters.substring(2);
  return callData;
};

export const getBalanceOfAddress = (
  tokenContractAddress: string,
  address: string,
) => {
  const abi = [
    {
      constant: true,
      inputs: [
        {
          name: "_owner",
          type: "address",
        },
      ],
      name: "balanceOf",
      outputs: [
        {
          name: "balance",
          type: "uint256",
        },
      ],
      payable: false,
      stateMutability: "view",
      type: "function",
    },
  ];
  const contract = new ethers.Contract(
    tokenContractAddress,
    abi,
    ethers.provider,
  );
  return contract.balanceOf(address);
};
