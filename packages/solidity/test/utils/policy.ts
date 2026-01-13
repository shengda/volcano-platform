import { ethers, upgrades } from "hardhat";
import { DELEGATE_CALL, execSafeTx } from ".";
import { setSignerBalance, setAddressBalance } from "./balances";
import { ContractContext, deploySafeWallet } from "./deploy";
import { randomBytes32, randomAddress } from "./random";
import { AddWhichPolicies } from "./types";
import { expect } from "chai";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export const encodePolicyHash = (policies: string[]) => {
  const abiEncoded = defaultAbiCoder.encode(["address[]"], [policies]);
  return ethers.keccak256(abiEncoded);
};

export const sortPolicyAddresses = (policies: string[]) => {
  return policies.sort((a, b) => {
    const intA = BigInt(a);
    const intB = BigInt(b);
    return intA < intB ? -1 : intA > intB ? 1 : 0;
  });
};

export const sortPolicyAddressesAndProofs = (
  policies: string[],
  proofs: string[],
) => {
  const paired = policies.slice().map((policy, index) => ({
    policy: policy,
    proof: proofs[index],
  }));
  paired.sort((a, b) => {
    const intA = BigInt(a.policy);
    const intB = BigInt(b.policy);
    return intA < intB ? -1 : intA > intB ? 1 : 0;
  });
  const sortedPolicies = paired.map((p) => p.policy);
  const sortedProofs = paired.map((p) => p.proof);
  const sortedProofsData = defaultAbiCoder.encode(["bytes[]"], [sortedProofs]);
  return { policies: sortedPolicies, proofs: sortedProofsData };
};

export const sortPolicyAddressesAndProofsForMultiSend = (
  policies: string[],
  proofs: string[][],
) => {
  // Pair policies with their corresponding index
  const paired = policies.map((policy, index) => ({
    policy: policy,
    index: index,
  }));

  // Sort the pairs based on policies
  paired.sort((a, b) => {
    const intA = BigInt(a.policy);
    const intB = BigInt(b.policy);
    return intA < intB ? -1 : intA > intB ? 1 : 0;
  });

  // Extract sorted policies
  const sortedPolicies = paired.map((p) => p.policy);

  // Sort the columns of proofs according to the sorted policy indices
  const sortedProofs = proofs.map((row) => paired.map((p) => row[p.index]));

  // Encode sorted proofs
  const sortedProofsData = defaultAbiCoder.encode(
    ["bytes[][]"],
    [sortedProofs],
  );

  return { policies: sortedPolicies, proofs: sortedProofsData };
};

export const setupPolicyAndSafe = async (
  context: ContractContext,
  deployParams: AddWhichPolicies = AddWhichPolicies.SpendingLimitOnly,
) => {
  const executor = ethers.Wallet.createRandom(ethers.provider);
  const delegate = ethers.Wallet.createRandom(ethers.provider);

  const owners = Array.from({ length: 3 }, () =>
    ethers.Wallet.createRandom(ethers.provider),
  );
  const ownerAddresses = owners.map((owner) => owner.address);
  const threshold = 1;

  const groupId = randomBytes32();
  const target = randomAddress();

  const {
    policyManager,
    spendingLimitPolicy,
    allowlistPolicy,
    safeSingleton,
    safeProxyFactory,
    swapLimitPolicy,
  } = context;

  const spendingLimitPolicyAddress = await spendingLimitPolicy.getAddress();
  const allowlistPolicyAddress = await allowlistPolicy.getAddress();
  const swapLimitPolicyAddress = await swapLimitPolicy.getAddress();
  let policies: string[] = [];
  if (deployParams === AddWhichPolicies.SpendingAndCall) {
    policies.push(spendingLimitPolicyAddress, allowlistPolicyAddress);
  } else if (deployParams === AddWhichPolicies.SwapAndCall) {
    policies.push(swapLimitPolicyAddress, allowlistPolicyAddress);
  } else if (deployParams === AddWhichPolicies.CallOnly) {
    policies.push(allowlistPolicyAddress);
  } else if (deployParams === AddWhichPolicies.SpendingLimitOnly) {
    policies.push(spendingLimitPolicyAddress);
  } else if (deployParams === AddWhichPolicies.SwapLimitOnly) {
    policies.push(swapLimitPolicyAddress);
  }

  policies = sortPolicyAddresses(policies);
  const policyHash = encodePolicyHash(policies);

  await setSignerBalance(executor, "10");
  await setSignerBalance(delegate, "10");
  await setSignerBalance(owners[0], "10");

  const initializeEditorData = policyManager.interface.encodeFunctionData(
    "initializeEditor",
    [groupId],
  );
  const addPolicyAccessData = policyManager.interface.encodeFunctionData(
    "addGroupPolicyAccess",
    [groupId, policies],
  );
  const addGroupToSafeData = policyManager.interface.encodeFunctionData(
    "addGroupToSafe",
    [groupId],
  );

  const addDelegateToGroupData = policyManager.interface.encodeFunctionData(
    "addDelegatesToGroup",
    [groupId, [delegate.address]],
  );

  const safe = await deploySafeWallet(
    safeProxyFactory,
    safeSingleton,
    ownerAddresses,
    threshold,
    executor,
  );
  const safeAddress = await safe.getAddress();
  const policyManagerAddress = await policyManager.getAddress();

  await setAddressBalance(safeAddress, "10");

  const implementationAddress =
    await upgrades.erc1967.getImplementationAddress(policyManagerAddress);
  const enableData = policyManager.interface.encodeFunctionData("enable", [
    policyManagerAddress,
  ]);
  await execSafeTx(
    safe,
    owners,
    implementationAddress,
    0,
    enableData,
    DELEGATE_CALL,
  );

  const multicallData = policyManager.interface.encodeFunctionData(
    "multicall",
    [
      [
        initializeEditorData,
        addPolicyAccessData,
        addGroupToSafeData,
        addDelegateToGroupData,
      ],
    ],
  );

  await execSafeTx(safe, owners, policyManagerAddress, 0, multicallData);

  return {
    groupId,
    safe,
    owners,
    delegate,
    policyHash,
  };
};
