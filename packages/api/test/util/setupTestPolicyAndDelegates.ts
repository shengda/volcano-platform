import { buildWallet } from "../../src/wallet/tests/buildWallet";
import { PolicyRulesInput, TimePeriod } from "../graphql/generated/graphql";
import { createUpdatePolicyTransaction } from "./createUpdatePolicyTransaction";
import { TestApiAuth } from "./setupTestAuth";
import { TestApiContext } from "./setupTestContext";
import { submitConfirmation } from "./submitConfirmation";
import { Arrays } from "@fountain/common/src/Arrays";
import { isNullish } from "@fountain/common/src/Undefined";
import {
  NATIVE_CURRENCY_ADDRESS,
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  createSafeTx,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import assert from "assert";
import { HDNodeWallet, Wallet, parseEther } from "ethers";

export type TestApiPolicyAndDelegates = Readonly<{
  delegates: readonly [HDNodeWallet, ...HDNodeWallet[]];
  policyRules: readonly PolicyRulesInput[];
}>;

export async function setupTestPolicyAndDelegates(
  context: TestApiContext,
  auth: TestApiAuth,
): Promise<TestApiPolicyAndDelegates> {
  const delegates: HDNodeWallet[] = Array.from({ length: 3 }, () =>
    Wallet.createRandom(context.provider),
  );
  assert(Arrays.isNonEmpty(delegates));

  const delegateAddresses = delegates.map((d) =>
    Address.ofStringOrThrow(d.address),
  );
  for (const delegate of delegateAddresses) {
    await buildWallet({
      name: "Delegate Wallet Test",
      address: delegate,
      contactId: auth.contact.id,
      organizationId: auth.org.id,
      chainIds: [ChainId.ANY_CHAIN_ID],
    });
    await context.provider.send("hardhat_setBalance", [
      delegate,
      "0x" + parseEther("100").toString(16),
    ]);
  }

  const policyRules: readonly PolicyRulesInput[] = [
    {
      groupId: "", // sentinel value: creates a new group.
      delegates: delegateAddresses,
      transferControls: [
        {
          tokenAddress: NATIVE_CURRENCY_ADDRESS,
          destinations: delegateAddresses,
          spendingLimits: [
            {
              valueLimit: 0n,
              timePeriod: TimePeriod.Daily,
              approvals: 0n,
            },
            {
              valueLimit: 1000n,
              timePeriod: TimePeriod.Daily,
              approvals: 1n,
            },
          ],
        },
      ],
      allowlistPolicies: [],
      swapPolicies: [],
    },
  ];

  const policyResult = await createUpdatePolicyTransaction({
    safeId: auth.safe.safeId,
    policyRules: [...policyRules],
  });

  // Sign and approve the policy update transaction
  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
    context.chainId,
    context.typedSafe.address,
  );
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error("No safe found at address");
  }
  const policyTx = await createSafeTx(
    context.chainId,
    context.typedSafe.address,
    {
      nonce: policyResult.nonce,
      to: policyResult.txData.to,
      value: policyResult.txData.value.toString(),
      data: policyResult.txData.data,
      operation: policyResult.txData.operation,
    },
  );
  const safeSig = await safeSdk.signTypedData(policyTx.safeTx, "v4");
  const signerAddress = Address.ofStringOrThrow(safeSig.signer);
  const confirmation = await submitConfirmation({
    transactionId: policyResult.transactionId,
    signerAddress: signerAddress,
    signature: safeSig.data,
  });
  if (isNullish(confirmation.data)) {
    throw new Error(
      `Submit confirmation was unsuccessful!: ${JSON.stringify(confirmation)}`,
    );
  }

  // Execute the policy update transaction
  policyTx.safeTx.addSignature(safeSig);
  const txResult = await safeSdk.executeTransaction(policyTx.safeTx);
  const txReceipt = await txResult.transactionResponse?.wait();

  if (isNullish(txReceipt)) {
    throw new Error("Transaction failed to execute");
  }

  return {
    policyRules,
    delegates,
  };
}
