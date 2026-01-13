import { getAdapter, getProviderOrThrow } from "../singletons";
import { policyManagerInterface, multiSendInterface } from "../constants";
import { SafeFactory } from "@safe-global/protocol-kit";
import { ChainId } from "../types/ChainId";
import { Address } from "../types/Address";
import { automationManagerInterface, encodeMultisendTx } from "../automations";
import { getContractAddress, Operation } from "..";
import { IntentActionManager__factory } from "@fountain/solidity";
import { IMPLEMENTATION_SLOT } from "../networks";

export const deployNewSafe = async (
  owners: Address[],
  threshold: number,
  chainId: ChainId,
): Promise<Address> => {
  const ethAdapter = getAdapter(chainId);
  if (!ethAdapter)
    throw new Error(`No adapter found for chain ${chainId.toString()}`);
  const provider = getProviderOrThrow(chainId);
  const safeFactory = await SafeFactory.create({
    ethAdapter,
    safeVersion: "1.3.0",
  });

  const multisendAddress = getContractAddress(chainId, "multisend");
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  const policyManagerAddress = getContractAddress(chainId, "policyManager");
  const policyImplementationSlot = await provider.getStorage(
    policyManagerAddress,
    IMPLEMENTATION_SLOT,
  );
  const policyImplementationAddress = Address.ofStringOrThrow(
    `0x${policyImplementationSlot.slice(-40)}`,
  );

  const policyManagerTxData = encodeMultisendTx({
    to: policyImplementationAddress,
    data: policyManagerInterface.encodeFunctionData("enable", [
      policyManagerAddress,
    ]),
    operation: Operation.DelegateCall,
    value: "0",
  }).slice(2);
  const automationManagerTxData = encodeMultisendTx({
    to: automationManagerAddress,
    data: automationManagerInterface.encodeFunctionData("enable"),
    operation: Operation.DelegateCall,
    value: "0",
  }).slice(2);

  const intentActionManagerAddress = getContractAddress(
    chainId,
    "intentActionManager",
  );
  const intentManagerAddress = getContractAddress(
    chainId,
    "intentActionManager",
  );

  const intentImplementationSlot = await provider.getStorage(
    intentManagerAddress,
    IMPLEMENTATION_SLOT,
  );
  const intentImplementationAddress = Address.ofStringOrThrow(
    `0x${intentImplementationSlot.slice(-40)}`,
  );
  const intentActionManagerData = encodeMultisendTx({
    to: intentImplementationAddress,
    data: IntentActionManager__factory.createInterface().encodeFunctionData(
      "enable",
      [intentActionManagerAddress],
    ),
    operation: Operation.DelegateCall,
    value: "0",
  }).slice(2);

  const data = multiSendInterface.encodeFunctionData("multiSend", [
    `0x${policyManagerTxData}${automationManagerTxData}${intentActionManagerData}`,
  ]);

  const safeWallet = await safeFactory.deploySafe({
    safeAccountConfig: {
      owners,
      threshold,
      to: multisendAddress,
      data,
    },
    saltNonce: ((Math.random() * 1e5) >> 0).toString(),
  });

  return Address.ofStringOrThrow(await safeWallet.getAddress());
};
