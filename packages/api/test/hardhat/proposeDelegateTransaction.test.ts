import { buildWallet } from "../../src/wallet/tests/buildWallet";
import {
  PolicyRulesInput,
  TimePeriod,
  DelegateTransactionType,
  ProposeDelegateTransactionMutation,
  SwapType,
} from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { proposeDelegateTransaction } from "../util/proposeDelegateTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { FountainId } from "@fountain/common/src/FountainId";
import {
  delegateSmartContractTransactionIdPrefix,
  delegateSwapIdPrefix,
  delegateTransferIdPrefix,
} from "@fountain/drizzle";
import {
  getRecommendedSmartContractTransactionPolicy,
  getRecommendedSwapPolicy,
  getRecommendedTransferPolicy,
} from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import {
  ALLOW_ALL_VALUE,
  DelegateTxData,
  PolicyContractType,
  PolicyRules,
  createDelegateSmartContractTx,
  createDelegateTransferTx,
  createUpdatePolicyTx,
  prepareProofsAndExecuteDelegateTx,
  generateOnChainPolicyChangeDiff,
  signDelegateTx,
  NATIVE_CURRENCY_ADDRESS,
  setContractAddress,
  MULTISEND_ADDRESS,
  tokenInterface,
  Operation,
} from "@fountain/protocol-sdk";
import { testCounterABI } from "@fountain/protocol-sdk/src/constants";
import { getFunctionSelector } from "@fountain/protocol-sdk/src/policies/allowlist-policy/utils";
import { createSwapTxData } from "@fountain/protocol-sdk/src/swaps/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { randomAddress } from "@fountain/solidity";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { HDNodeWallet, Wallet, parseEther } from "ethers";
import { encodeMulti, OperationType } from "ethers-multisend";
import { isNullish } from "remeda";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

describe("proposeDelegateTransaction", () => {
  let TOKEN_ADDRESS!: Address;
  let SMART_CONTRACT_ADDRESS!: Address;
  let SMART_CONTRACT_CALL_DATA!: string;
  let POLICY_RULES!: PolicyRulesInput[];
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let ALLOWED_POLICY_TYPES!: PolicyContractType[];
  let RECOMMENDED_TRANSFER_POLICY!: PolicyRules;
  let RECOMMENDED_SMART_CONTRACT_TX_POLICY!: PolicyRules;
  let RECOMMENDED_SWAP_POLICY!: PolicyRules;
  let DELEGATE_TX_DATA!: Readonly<{
    delegateNativeTransferData: DelegateTxData;
    delegateNativeTransferResult: ProposeDelegateTransactionMutation["proposeDelegateTransaction"];
    delegateTokenTransferData: DelegateTxData;
    delegateTokenTransferResult: ProposeDelegateTransactionMutation["proposeDelegateTransaction"];
    delegateSmartContractTxData: DelegateTxData;
    delegateSmartContractTxResult: ProposeDelegateTransactionMutation["proposeDelegateTransaction"];
  }>;

  before(async () => (DB = await setupTestDb()));
  after(() => {
    DB.stop();
    sinonStub.restore();
  });
  before(async () => {
    // Setup test context
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 1 });
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: CONTEXT.contracts.policyManager.target,
      spendingLimitPolicyAddress: CONTEXT.contracts.spendingLimitPolicy.target,
      allowlistPolicyAddress: CONTEXT.contracts.allowlistPolicy.target,
      swapPolicyAddress: CONTEXT.contracts.swapLimitPolicy.target,
    });
    AUTH = await setupTestAuth(
      CONTEXT.typedSafe.address,
      CONTEXT.chainId,
      CONTEXT.owners,
    );
    TOKEN_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.testToken.getAddress(),
    );
    SMART_CONTRACT_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.counterSmartContract.getAddress(),
    );
    SMART_CONTRACT_CALL_DATA =
      CONTEXT.counterSmartContract.interface.encodeFunctionData("inc", [5n]);
    DELEGATES = Array.from({ length: 3 }, () =>
      Wallet.createRandom(CONTEXT.provider),
    );
    DELEGATE_ADDRESSES = DELEGATES.map((d) =>
      Address.ofStringOrThrow(d.address),
    );
    setContractAddress(CONTEXT.chainId, "multisend", MULTISEND_ADDRESS);
    for (const delegate of DELEGATE_ADDRESSES) {
      await buildWallet({
        name: "Delegate Wallet Test",
        address: delegate,
        contactId: AUTH.contact.id,
        organizationId: AUTH.org.id,
        chainIds: [CONTEXT.chainId],
      });
    }
    await CONTEXT.provider.send("hardhat_setBalance", [
      DELEGATES[0]!.address,
      "0x" + parseEther("100").toString(16),
    ]);
    POLICY_RULES = [
      {
        groupId: "",
        delegates: DELEGATE_ADDRESSES,
        transferControls: [
          {
            tokenAddress: NATIVE_CURRENCY_ADDRESS,
            destinations: DELEGATE_ADDRESSES,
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
              {
                valueLimit: 2000n,
                timePeriod: TimePeriod.Daily,
                approvals: 2n,
              },
            ],
          },
          {
            tokenAddress: TOKEN_ADDRESS,
            destinations: DELEGATE_ADDRESSES,
            spendingLimits: [
              {
                valueLimit: 0n,
                timePeriod: TimePeriod.Daily,
                approvals: 0n,
              },
            ],
          },
        ],
        allowlistPolicies: [
          {
            functionAccesses: [
              {
                sig: getFunctionSelector(testCounterABI, "inc"),
                valueLimit: parseEther("10"),
                operation: Operation.Call,
                approvals: 0n,
              },
            ],
            policyHash: ALLOW_ALL_VALUE,
            target: SMART_CONTRACT_ADDRESS,
          },
        ],
        swapPolicies: [
          {
            inputToken: NATIVE_CURRENCY_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN_ADDRESS,
                inputTokenAmount: 10n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
    ];
    ALLOWED_POLICY_TYPES = ["spending", "allowlistPolicy", "swapLimitPolicy"];

    // Sign and execute policy update transaction
    const policyChanges = await generateOnChainPolicyChangeDiff(
      POLICY_RULES,
      CONTEXT.typedSafe.address,
      CONTEXT.chainId,
    );
    const policyTx = await createUpdatePolicyTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      txDiff: policyChanges,
      nonce: 0,
    });
    const policyTxSig = await CONTEXT.typedSafe.safe.signTypedData(
      policyTx.safeTx,
      "v4",
    );
    policyTx.safeTx.addSignature(policyTxSig);
    const txResult = await CONTEXT.typedSafe.safe.executeTransaction(
      policyTx.safeTx,
    );
    const txReceipt = await txResult.transactionResponse?.wait();
    if (isNullish(txReceipt)) {
      throw new Error("Policy update transaction failed");
    }
    expect(txReceipt.status).to.eq(1);
  });

  it("Fetches recommended policy rule for delegate transfer", async () => {
    const policyNativeTransfer = await getRecommendedTransferPolicy({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      toAddress: DELEGATE_ADDRESSES[1]!,
      spendAmount: 100n,
    });

    if (policyNativeTransfer === undefined) {
      throw new Error("Policy rule not found for delegate transfer");
    }

    const policyTokenTransfer = await getRecommendedTransferPolicy({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      tokenAddress: TOKEN_ADDRESS,
      toAddress: DELEGATE_ADDRESSES[1]!,
      spendAmount: 1000n,
    });

    if (policyTokenTransfer === undefined) {
      throw new Error("Policy rule not found for delegate transfer");
    }

    expect(policyNativeTransfer.recommendedPolicy.groupId).to.eq(
      policyTokenTransfer.recommendedPolicy.groupId,
    );
    RECOMMENDED_TRANSFER_POLICY = policyNativeTransfer.recommendedPolicy;
  });

  it("Fetches recommended policy rule for delegate smart contract transaction", async () => {
    const policy = await getRecommendedSmartContractTransactionPolicy({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      contractAddress: SMART_CONTRACT_ADDRESS,
      data: SMART_CONTRACT_CALL_DATA,
      value: "100",
    });

    if (policy === undefined) {
      throw new Error("Policy rule not found for smart contract transaction");
    }

    RECOMMENDED_SMART_CONTRACT_TX_POLICY = policy.recommendedPolicy;
  });

  it("Fetches recommended policy rule for delegate swap", async () => {
    const policySwap = await getRecommendedSwapPolicy({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      sellToken: NATIVE_CURRENCY_ADDRESS,
      sellAmount: 5n,
      buyToken: TOKEN_ADDRESS,
      buyAmount: 5n,
    });

    if (policySwap === undefined) {
      throw new Error("Policy rule not found for delegate swap");
    }

    RECOMMENDED_SWAP_POLICY = policySwap.recommendedPolicy;
  });

  it("Proposes transactions", async () => {
    // Create and propose delegate native transfer
    const delegateNativeTransfer = createDelegateTransferTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      toAddress: DELEGATE_ADDRESSES[1]!,
      amount: 100n,
      transactionIndex: 0n,
    });
    const delegateSigner = DELEGATES[0]!;
    const delegateNativeSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateNativeTransfer.delegateTx,
    });
    const delegateNativeTransferResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateTransfer,
      txData: {
        to: Address.ofStringOrThrow(delegateNativeTransfer.delegateTx.to),
        value: BigInt(delegateNativeTransfer.delegateTx.value),
        data: delegateNativeTransfer.delegateTx.data,
        operation: delegateNativeTransfer.delegateTx.operation,
      },
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateNativeSig,
    });

    if (delegateNativeTransferResult.__typename !== "DelegateTransfer") {
      throw new Error("Unexpected transaction type");
    }

    expect(
      FountainId.isFountainId(
        delegateTransferIdPrefix,
        delegateNativeTransferResult.transactionId,
      ),
    ).to.be.true;
    expect(delegateNativeTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(delegateNativeTransferResult.transactionIndex).to.eq(0);
    expect(delegateNativeTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(delegateNativeTransferResult.delegateTxHash).to.eq(
      delegateNativeTransfer.delegateTxHash,
    );
    expect(delegateNativeTransferResult.transfer.tokenAddress).to.eq(
      NATIVE_CURRENCY_ADDRESS,
    );
    expect(delegateNativeTransferResult.transfer.toAddress).to.eq(
      DELEGATE_ADDRESSES[1]!,
    );
    expect(delegateNativeTransferResult.transfer.amount).to.eq(100n);
    expect(
      delegateNativeTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(0);
    expect(delegateNativeTransferResult.status).to.eq("ReadyToExecute");

    // Create and propose delegate token transfer
    const delegateTokenTransfer = createDelegateTransferTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      tokenAddress: TOKEN_ADDRESS,
      toAddress: DELEGATE_ADDRESSES[1]!,
      amount: 100n,
      transactionIndex: 1n,
    });
    const delegateTokenSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateTokenTransfer.delegateTx,
    });
    const delegateTokenTransferResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateTransfer,
      txData: {
        to: Address.ofStringOrThrow(delegateTokenTransfer.delegateTx.to),
        value: BigInt(delegateTokenTransfer.delegateTx.value),
        data: delegateTokenTransfer.delegateTx.data,
        operation: delegateTokenTransfer.delegateTx.operation,
      },
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateTokenSig,
    });

    if (delegateTokenTransferResult.__typename !== "DelegateTransfer") {
      throw new Error("Unexpected transaction type");
    }

    expect(
      FountainId.isFountainId(
        delegateTransferIdPrefix,
        delegateTokenTransferResult.transactionId,
      ),
    ).to.be.true;
    expect(delegateTokenTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(delegateTokenTransferResult.transactionIndex).to.eq(1);
    expect(delegateTokenTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(delegateTokenTransferResult.delegateTxHash).to.eq(
      delegateTokenTransfer.delegateTxHash,
    );
    expect(delegateTokenTransferResult.transfer.tokenAddress).to.eq(
      TOKEN_ADDRESS,
    );
    expect(delegateTokenTransferResult.transfer.toAddress).to.eq(
      DELEGATE_ADDRESSES[1]!,
    );
    expect(delegateTokenTransferResult.transfer.amount).to.eq(100n);
    expect(
      delegateTokenTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(0);
    expect(delegateTokenTransferResult.status).to.eq("ReadyToExecute");

    // Create and propose delegate smart contract transaction

    const delegateSmartContractTx = createDelegateSmartContractTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      to: SMART_CONTRACT_ADDRESS,
      data: SMART_CONTRACT_CALL_DATA,
      value: parseEther("1").toString(),
      transactionIndex: 2n,
    });
    const delegateSmartContractTxSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateSmartContractTx.delegateTx,
    });
    const delegateSmartContractTxResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateSmartContractTransaction,
      txData: {
        to: Address.ofStringOrThrow(delegateSmartContractTx.delegateTx.to),
        value: BigInt(delegateSmartContractTx.delegateTx.value),
        data: delegateSmartContractTx.delegateTx.data,
        operation: delegateSmartContractTx.delegateTx.operation,
      },
      groupId: RECOMMENDED_SMART_CONTRACT_TX_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateSmartContractTxSig,
    });

    if (
      delegateSmartContractTxResult.__typename !==
      "DelegateSmartContractTransaction"
    ) {
      throw new Error("Unexpected transaction type");
    }

    expect(
      FountainId.isFountainId(
        delegateSmartContractTransactionIdPrefix,
        delegateSmartContractTxResult.transactionId,
      ),
    ).to.be.true;
    expect(delegateSmartContractTxResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(delegateSmartContractTxResult.transactionIndex).to.eq(2);
    expect(delegateSmartContractTxResult.createdBy.id).to.eq(AUTH.user.id);
    expect(delegateSmartContractTxResult.delegateTxHash).to.eq(
      delegateSmartContractTx.delegateTxHash,
    );
    expect(delegateSmartContractTxResult.txData.to).to.eq(
      SMART_CONTRACT_ADDRESS,
    );
    expect(delegateSmartContractTxResult.txData.value).to.eq(parseEther("1"));
    expect(delegateSmartContractTxResult.txData.data).to.eq(
      SMART_CONTRACT_CALL_DATA,
    );
    expect(
      delegateSmartContractTxResult.confirmationDetails.confirmationsRequired,
    ).to.eq(0);
    expect(delegateSmartContractTxResult.status).to.eq("ReadyToExecute");

    // Create and propose delegate swap
    const swapData = {
      sellToken: NATIVE_CURRENCY_ADDRESS,
      sellAmount: 5n,
      buyToken: TOKEN_ADDRESS,
      buyAmount: 5n,
      type: "ZeroEx",
      recipient: CONTEXT.typedSafe.address,
    };

    const delegateSwapTxData = await createSwapTxData({
      value: 0n,
      to: Address.ofStringOrThrow(randomAddress()),
      data: "0x",
      allowanceTarget: Address.ofStringOrThrow(randomAddress()),
      sellToken: swapData.sellToken,
      sellAmount: swapData.sellAmount,
    });

    const delegateSwapTx: DelegateTxData = {
      ...delegateSwapTxData,
      safe: CONTEXT.typedSafe.address,
      delegate: DELEGATE_ADDRESSES[0]!,
      operation: Operation.Call,
      transactionIndex: "3",
      groupId: RECOMMENDED_SWAP_POLICY.groupId,
    };

    const delegateSwapSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateSwapTx,
    });

    const delegateSwapResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateSwap,
      txData: {
        to: Address.ofStringOrThrow(delegateSwapTx.to),
        value: BigInt(delegateSwapTx.value),
        data: delegateSwapTx.data,
        operation: delegateSwapTx.operation,
      },
      groupId: RECOMMENDED_SWAP_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateSwapSig,
      metadata: {
        swap: {
          ...swapData,
          type: SwapType.ZeroEx,
        },
      },
    });

    if (delegateSwapResult.__typename !== "DelegateSwap") {
      throw new Error("Unexpected transaction type");
    }

    expect(
      FountainId.isFountainId(
        delegateSwapIdPrefix,
        delegateSwapResult.transactionId,
      ),
    ).to.be.true;
    expect(delegateSwapResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(delegateSwapResult.transactionIndex).to.eq(3);
    expect(delegateSwapResult.createdBy.id).to.eq(AUTH.user.id);
    expect(delegateSwapResult.swap.sellToken).to.eq(swapData.sellToken);
    expect(delegateSwapResult.swap.buyToken).to.eq(swapData.buyToken);
    expect(delegateSwapResult.swap.sellAmount).to.eq(swapData.sellAmount);
    expect(delegateSwapResult.swap.buyAmount).to.eq(swapData.buyAmount);
    expect(delegateSwapResult.swap.recipient).to.eq(swapData.recipient);
    expect(delegateSwapResult.swap.type).to.eq(swapData.type);
    expect(delegateSwapResult.confirmationDetails.confirmationsRequired).to.eq(
      0,
    );
    expect(delegateSwapResult.status).to.eq("ReadyToExecute");

    DELEGATE_TX_DATA = {
      delegateNativeTransferData: delegateNativeTransfer.delegateTx,
      delegateNativeTransferResult: delegateNativeTransferResult,
      delegateTokenTransferData: delegateTokenTransfer.delegateTx,
      delegateTokenTransferResult: delegateTokenTransferResult,
      delegateSmartContractTxData: delegateSmartContractTx.delegateTx,
      delegateSmartContractTxResult: delegateSmartContractTxResult,
    };
  });

  it("Owner executes native transfer on behalf of delegate with 0 approvals", async () => {
    const executor = CONTEXT.owners[0]!;
    const sig =
      DELEGATE_TX_DATA.delegateNativeTransferResult.confirmationDetails
        .confirmations[0]!.signature;
    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: DELEGATE_TX_DATA.delegateNativeTransferData,
        delegateSignature: sig,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });

  it("Delegate executes token transfer with 0 approvals", async () => {
    const executor = DELEGATES[0]!;
    const sig =
      DELEGATE_TX_DATA.delegateTokenTransferResult.confirmationDetails
        .confirmations[0]!.signature;
    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: DELEGATE_TX_DATA.delegateTokenTransferData,
        delegateSignature: sig,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });

  it("Delegate executes smart contract transaction with 0 approvals", async () => {
    const executor = DELEGATES[0]!;
    const sig =
      DELEGATE_TX_DATA.delegateSmartContractTxResult.confirmationDetails
        .confirmations[0]!.signature;
    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: DELEGATE_TX_DATA.delegateSmartContractTxData,
        delegateSignature: sig,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");

    expect(await CONTEXT.counterSmartContract.get()).to.eq(5n);
  });

  it("Make the same transfer twice batch", async () => {
    const executor = CONTEXT.owners[0]!;
    const delegateSigner = DELEGATES[0]!;
    const transferTx = {
      to: DELEGATE_ADDRESSES[1]!,
      value: "100",
      data: "0x",
      operation: 0,
    };

    const preparedBatch = encodeMulti([transferTx, transferTx]);

    await CONTEXT.provider.send("hardhat_setBalance", [
      DELEGATES[0]!.address,
      "0x" + parseEther("100").toString(16),
    ]);

    const delegateSmartContractTx = createDelegateSmartContractTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      to: Address.ofStringOrThrow(preparedBatch.to),
      data: preparedBatch.data,
      value: "0",
      operation: OperationType.DelegateCall,
      transactionIndex: 4n,
    });
    const delegateSmartContractTxSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateSmartContractTx.delegateTx,
    });
    const delegateSmartContractTxResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateSmartContractTransaction,
      txData: {
        to: Address.ofStringOrThrow(delegateSmartContractTx.delegateTx.to),
        value: BigInt(delegateSmartContractTx.delegateTx.value),
        data: delegateSmartContractTx.delegateTx.data,
        operation: delegateSmartContractTx.delegateTx.operation,
      },
      groupId: RECOMMENDED_SMART_CONTRACT_TX_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateSmartContractTxSig,
    });

    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: delegateSmartContractTx.delegateTx,
        delegateSignature:
          delegateSmartContractTxResult.confirmationDetails.confirmations[0]!
            .signature,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });

  it("a native transfer and a token transfer (two different proofs)", async () => {
    const executor = CONTEXT.owners[0]!;
    const delegateSigner = DELEGATES[0]!;
    const ethTransferTx = {
      to: DELEGATE_ADDRESSES[1]!,
      value: "100",
      data: "0x",
      operation: 0,
    };

    const tokenTransferTx = {
      to: TOKEN_ADDRESS,
      value: "0",
      data: tokenInterface.encodeFunctionData("transfer", [
        DELEGATE_ADDRESSES[1]!,
        3n,
      ]),
      operation: 0,
    };

    const preparedBatch = encodeMulti([ethTransferTx, tokenTransferTx]);

    await CONTEXT.provider.send("hardhat_setBalance", [
      DELEGATES[0]!.address,
      "0x" + parseEther("100").toString(16),
    ]);

    const delegateSmartContractTx = createDelegateSmartContractTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      groupId: RECOMMENDED_TRANSFER_POLICY.groupId,
      delegateAddress: DELEGATE_ADDRESSES[0]!,
      to: Address.ofStringOrThrow(preparedBatch.to),
      data: preparedBatch.data,
      value: "0",
      operation: OperationType.DelegateCall,
      transactionIndex: 5n,
    });
    const delegateSmartContractTxSig = await signDelegateTx({
      chainId: CONTEXT.chainId,
      signer: delegateSigner,
      delegateTx: delegateSmartContractTx.delegateTx,
    });
    const delegateSmartContractTxResult = await proposeDelegateTransaction({
      safeId: AUTH.safe.safeId,
      txType: DelegateTransactionType.DelegateSmartContractTransaction,
      txData: {
        to: Address.ofStringOrThrow(delegateSmartContractTx.delegateTx.to),
        value: BigInt(delegateSmartContractTx.delegateTx.value),
        data: delegateSmartContractTx.delegateTx.data,
        operation: delegateSmartContractTx.delegateTx.operation,
      },
      groupId: RECOMMENDED_SMART_CONTRACT_TX_POLICY.groupId,
      signerAddress: DELEGATE_ADDRESSES[0]!,
      signature: delegateSmartContractTxSig,
    });

    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId: CONTEXT.chainId,
        executor: executor,
        delegateTx: delegateSmartContractTx.delegateTx,
        delegateSignature:
          delegateSmartContractTxResult.confirmationDetails.confirmations[0]!
            .signature,
        allowedPolicyTypes: ALLOWED_POLICY_TYPES,
      }),
    ).to.emit(CONTEXT.contracts.policyManager, "DelegateTxExecutionSuccess");
  });
});
