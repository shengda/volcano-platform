import {
  OwnerTransactionType,
  PolicyRulesInput,
  TimePeriod,
  ProposeOwnerTransactionInput,
  SwapType,
  AutomationTxType,
} from "../graphql/generated/graphql";
import { mockOutSubgraphClient } from "../mockSubgraphs";
import { proposeOwnerTransaction } from "../util/proposeOwnerTransaction";
import { TestApiAuth, setupTestAuth } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import { FountainId } from "@fountain/common/src/FountainId";
import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import {
  ownerSmartContractTransactionIdPrefix,
  ownerSwapIdPrefix,
  ownerTransferIdPrefix,
  policyUpdateTransactionIdPrefix,
  safeOwnershipTransactionIdPrefix,
} from "@fountain/drizzle";
import {
  EthSafeSignature,
  NATIVE_CURRENCY_ADDRESS,
  NO_OP,
  Operation,
  Tx,
  createOwnerSmartContractTx,
  createOwnerSwapTx,
  createOwnerTransferTx,
  createSafeOwnershipUpdateTx,
  createSafeTransaction,
  createUpdatePolicyTx,
  executeSafeTransaction,
  generateOnChainPolicyChangeDiff,
} from "@fountain/protocol-sdk";
import {
  BalanceResolver,
  BalanceResolverNode,
  GelatoModuleData,
  OnchainResolverNode,
  createStartOnchainAutomationTx,
  encodeTrigger,
  encodeOnchainResolver,
} from "@fountain/protocol-sdk/src/automations";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { TriggerType, randomAddress } from "@fountain/solidity";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { MaxUint256, parseEther, hexlify, randomBytes } from "ethers";
import { Sinon } from "sinon";

let CONTEXT!: TestApiContext;
let AUTH!: TestApiAuth;
let DB!: StartedPostgreSqlContainer;
let sinonStub: Sinon;

describe("proposeOwnerTransaction", () => {
  let OWNER_TRANSACTIONS!: Readonly<{
    ownerNativeTransfer: ProposeOwnerTransactionInput;
    ownerTokenTransfer: ProposeOwnerTransactionInput;
    ownerSmartContractTransaction: ProposeOwnerTransactionInput;
    onwerSwap: ProposeOwnerTransactionInput;
    policyUpdateTransaction: ProposeOwnerTransactionInput;
    safeOwnershipUpdateTransaction: ProposeOwnerTransactionInput;
    startAutomationTransaction: ProposeOwnerTransactionInput;
  }>;
  let TOKEN_ADDRESS!: Address;
  let SMART_CONTRACT_ADDRESS!: Address;
  let ALLOWANCE_TARGET!: Address;
  let TO_ADDRESS!: Address;
  let POLICY_RULES!: PolicyRulesInput[];
  let DELEGATE_ADDRESSES!: Address[];
  let NEW_OWNERS!: Address[];
  let TASK_ID!: string;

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

    // Create and sign owner native and token transfers
    TOKEN_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.testToken.getAddress(),
    );
    TO_ADDRESS = Address.ofStringOrThrow(randomAddress());

    TASK_ID = hexlify(randomBytes(32));

    const ownerNativeTransfer = await createOwnerTransferTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      toAddress: TO_ADDRESS,
      amount: 100n,
      nonce: 0n,
    });
    const ownerNativeTransferSig = await CONTEXT.typedSafe.safe.signTypedData(
      ownerNativeTransfer.safeTx,
      "v4",
    );
    const ownerTokenTransfer = await createOwnerTransferTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      tokenAddress: TOKEN_ADDRESS,
      toAddress: TO_ADDRESS,
      amount: 50n,
      nonce: 1n,
    });
    const ownerTokenTransferSig = await CONTEXT.typedSafe.safe.signTypedData(
      ownerTokenTransfer.safeTx,
      "v4",
    );

    // Create owner smart contract transaction
    SMART_CONTRACT_ADDRESS = Address.ofStringOrThrow(
      await CONTEXT.counterSmartContract.getAddress(),
    );
    const smartContractCalldata =
      CONTEXT.counterSmartContract.interface.encodeFunctionData("inc", [5n]);
    const ownerSmartContractTransaction = await createOwnerSmartContractTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      smartContractAddress: SMART_CONTRACT_ADDRESS,
      data: smartContractCalldata,
      value: parseEther("1"),
      nonce: 0,
    });
    const ownerSmartContractTransactionSig =
      await CONTEXT.typedSafe.safe.signTypedData(
        ownerSmartContractTransaction,
        "v4",
      );

    // Create and sign swap transaction
    ALLOWANCE_TARGET = Address.ofStringOrThrow(randomAddress());

    const swapData = {
      sellToken: NATIVE_CURRENCY_ADDRESS,
      buyToken: TOKEN_ADDRESS,
      sellAmount: 10n,
      buyAmount: 20n,
      recipient: CONTEXT.typedSafe.address,
      type: "ZeroEx",
    };

    const swapTx = await createOwnerSwapTx({
      ...swapData,
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      nonce: 2,
      allowanceTarget: ALLOWANCE_TARGET,
      to: TO_ADDRESS,
      value: 0n,
      data: "0x",
    });

    const swapTxSig = await CONTEXT.typedSafe.safe.signTypedData(swapTx, "v4");

    // Create and sign policy update transaction
    DELEGATE_ADDRESSES = [
      Address.ofStringOrThrow(randomAddress()),
      Address.ofStringOrThrow(randomAddress()),
      Address.ofStringOrThrow(randomAddress()),
    ];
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
        ],
        allowlistPolicies: [],
        swapPolicies: [
          {
            inputToken: NATIVE_CURRENCY_ADDRESS,
            swapLimits: [
              {
                outputToken: TOKEN_ADDRESS,
                inputTokenAmount: 100n,
                timePeriod: TimePeriod.Daily,
              },
            ],
          },
        ],
      },
    ];
    const policyChanges = await generateOnChainPolicyChangeDiff(
      POLICY_RULES,
      CONTEXT.typedSafe.address,
      CONTEXT.chainId,
    );
    const policyTx = await createUpdatePolicyTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      txDiff: policyChanges,
      nonce: 3,
    });
    const policyTxSig = await CONTEXT.typedSafe.safe.signTypedData(
      policyTx.safeTx,
      "v4",
    );

    // Create and sign safe ownership transaction
    NEW_OWNERS = [
      Address.ofStringOrThrow(randomAddress()),
      Address.ofStringOrThrow(randomAddress()),
    ];
    const safeOwnershipTx = await createSafeOwnershipUpdateTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      operation: {
        kind: "SetOwnersAndThreshold",
        addOwners: new Set(NEW_OWNERS),
        removeOwners: new Set(),
        newThreshold: PositiveInteger.ofNumberOrThrow(2),
      },
      options: { nonce: 4 },
    });
    if (safeOwnershipTx === NO_OP)
      throw new Error("Expected safe ownership tx");
    const safeOwnershipTxSig = await CONTEXT.typedSafe.safe.signTypedData(
      safeOwnershipTx.safeTx,
      "v4",
    );

    // Create and sign start automation transaction
    const automationTask: Tx = {
      to: Address.ofStringOrThrow(randomAddress()),
      value: "100",
      data: "0x",
      operation: Operation.Call,
    };
    const moduleData: GelatoModuleData = {
      modules: ["Resolver", "Proxy", "SingleExec", "Trigger"],
      args: [
        "0x",
        "0x",
        "0x",
        encodeTrigger({ type: TriggerType.TIME, interval: 1n, start: 0n }),
      ],
    };

    const balanceResolver: BalanceResolver = {
      target: CONTEXT.typedSafe.address,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: 1000000n,
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const triggerResolverTree: OnchainResolverNode[] = [
      encodeOnchainResolver(CONTEXT.chainId, balanceResolverNode),
    ];

    const startAutomationTx = await createStartOnchainAutomationTx({
      chainId: CONTEXT.chainId,
      safeAddress: CONTEXT.typedSafe.address,
      nonce: 5n,
      request: {
        transaction: {
          to: automationTask.to,
          data: automationTask.data,
          value: automationTask.value,
          operation: automationTask.operation,
        },
        triggerResolverTree,
        moduleData,
        maxExecutions: 1n,
        approvers: [],
        feeToken: NATIVE_CURRENCY_ADDRESS,
        deadline: MaxUint256,
      },
    });
    const startAutomationTxSig = await CONTEXT.typedSafe.safe.signTypedData(
      startAutomationTx.safeTx,
      "v4",
    );

    OWNER_TRANSACTIONS = {
      ownerNativeTransfer: {
        safeId: AUTH.safe.safeId,
        nonce: ownerNativeTransfer.safeTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(ownerNativeTransferSig.signer),
        signature: ownerNativeTransferSig.data,
        txType: OwnerTransactionType.OwnerTransfer,
        txData: {
          to: Address.ofStringOrThrow(ownerNativeTransfer.safeTx.data.to),
          value: BigInt(ownerNativeTransfer.safeTx.data.value),
          data: ownerNativeTransfer.safeTx.data.data,
          operation: ownerNativeTransfer.safeTx.data.operation,
        },
      },
      ownerTokenTransfer: {
        safeId: AUTH.safe.safeId,
        nonce: ownerTokenTransfer.safeTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(ownerTokenTransferSig.signer),
        signature: ownerTokenTransferSig.data,
        txType: OwnerTransactionType.OwnerTransfer,
        txData: {
          to: Address.ofStringOrThrow(ownerTokenTransfer.safeTx.data.to),
          value: BigInt(ownerTokenTransfer.safeTx.data.value),
          data: ownerTokenTransfer.safeTx.data.data,
          operation: ownerTokenTransfer.safeTx.data.operation,
        },
      },
      ownerSmartContractTransaction: {
        safeId: AUTH.safe.safeId,
        nonce: ownerSmartContractTransaction.data.nonce,
        signerAddress: Address.ofStringOrThrow(
          ownerSmartContractTransactionSig.signer,
        ),
        signature: ownerSmartContractTransactionSig.data,
        txType: OwnerTransactionType.OwnerSmartContractTransaction,
        txData: {
          to: Address.ofStringOrThrow(ownerSmartContractTransaction.data.to),
          value: BigInt(ownerSmartContractTransaction.data.value),
          data: ownerSmartContractTransaction.data.data,
          operation: ownerSmartContractTransaction.data.operation,
        },
      },
      onwerSwap: {
        safeId: AUTH.safe.safeId,
        nonce: swapTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(swapTxSig.signer),
        signature: swapTxSig.data,
        txType: OwnerTransactionType.OwnerSwap,
        txData: {
          to: Address.ofStringOrThrow(swapTx.data.to),
          value: BigInt(swapTx.data.value),
          data: swapTx.data.data,
          operation: swapTx.data.operation,
        },
        metadata: {
          swap: {
            ...swapData,
            type: SwapType.ZeroEx,
          },
        },
      },
      policyUpdateTransaction: {
        safeId: AUTH.safe.safeId,
        nonce: policyTx.safeTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(policyTxSig.signer),
        signature: policyTxSig.data,
        txType: OwnerTransactionType.UpdatePolicyTransaction,
        txData: {
          to: Address.ofStringOrThrow(policyTx.safeTx.data.to),
          value: BigInt(policyTx.safeTx.data.value),
          data: policyTx.safeTx.data.data,
          operation: policyTx.safeTx.data.operation,
        },
      },
      safeOwnershipUpdateTransaction: {
        safeId: AUTH.safe.safeId,
        nonce: safeOwnershipTx.safeTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(safeOwnershipTxSig.signer),
        signature: safeOwnershipTxSig.data,
        txType: OwnerTransactionType.SafeOwnershipUpdateTransaction,
        txData: {
          to: Address.ofStringOrThrow(safeOwnershipTx.safeTx.data.to),
          value: BigInt(safeOwnershipTx.safeTx.data.value),
          data: safeOwnershipTx.safeTx.data.data,
          operation: safeOwnershipTx.safeTx.data.operation,
        },
      },
      startAutomationTransaction: {
        safeId: AUTH.safe.safeId,
        nonce: startAutomationTx.safeTx.data.nonce,
        signerAddress: Address.ofStringOrThrow(startAutomationTxSig.signer),
        signature: startAutomationTxSig.data,
        txType: OwnerTransactionType.StartAutomationTransaction,
        automationType: AutomationTxType.Start,
        txData: {
          to: Address.ofStringOrThrow(startAutomationTx.safeTx.data.to),
          value: BigInt(startAutomationTx.safeTx.data.value),
          data: startAutomationTx.safeTx.data.data,
          operation: startAutomationTx.safeTx.data.operation,
        },
        metadata: {
          taskId: TASK_ID,
          automationName: "test",
        },
      },
    };
  });

  it("Proposes owner native and token transfers", async () => {
    // Propose owner native transfer
    const ownerNativeTransferResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.ownerNativeTransfer,
    );

    if (ownerNativeTransferResult.__typename !== "OwnerTransfer")
      throw new Error("Expected owner transfer");

    expect(ownerNativeTransferResult.__typename).to.eq("OwnerTransfer");
    expect(
      FountainId.isFountainId(
        ownerTransferIdPrefix,
        ownerNativeTransferResult.transactionId,
      ),
    ).to.be.true;
    expect(ownerNativeTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerNativeTransferResult.nonce).to.be.eq(0);
    expect(ownerNativeTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerNativeTransferResult.transfer.tokenAddress).to.eq(
      NATIVE_CURRENCY_ADDRESS,
    );
    expect(ownerNativeTransferResult.transfer.toAddress).to.eq(TO_ADDRESS);
    expect(ownerNativeTransferResult.transfer.amount).to.eq(
      OWNER_TRANSACTIONS.ownerNativeTransfer.txData.value,
    );
    expect(
      ownerNativeTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(ownerNativeTransferResult.status).to.eq("ReadyToExecute");

    // Propose owner token transfer
    const ownerTokenTransferResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.ownerTokenTransfer,
    );

    if (ownerTokenTransferResult.__typename !== "OwnerTransfer")
      throw new Error("Expected owner transfer");

    expect(ownerTokenTransferResult.__typename).to.eq("OwnerTransfer");
    expect(
      FountainId.isFountainId(
        ownerTransferIdPrefix,
        ownerTokenTransferResult.transactionId,
      ),
    ).to.be.true;
    expect(ownerTokenTransferResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerTokenTransferResult.nonce).to.be.eq(1);
    expect(ownerTokenTransferResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerTokenTransferResult.transfer.tokenAddress).to.eq(TOKEN_ADDRESS);
    expect(ownerTokenTransferResult.transfer.toAddress).to.eq(TO_ADDRESS);
    expect(
      ownerTokenTransferResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(ownerTokenTransferResult.status).to.eq("ReadyToExecuteLater");
  });

  it("Proposes owner smart contract transaction", async () => {
    const ownerSmartContractTxResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.ownerSmartContractTransaction,
    );

    expect(ownerSmartContractTxResult.__typename).to.eq(
      "OwnerSmartContractTransaction",
    );
    expect(
      FountainId.isFountainId(
        ownerSmartContractTransactionIdPrefix,
        ownerSmartContractTxResult.transactionId,
      ),
    ).to.be.true;
    expect(ownerSmartContractTxResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerSmartContractTxResult.nonce).to.be.eq(0);
    expect(ownerSmartContractTxResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerSmartContractTxResult.txData.to).to.eq(SMART_CONTRACT_ADDRESS);
    expect(ownerSmartContractTxResult.txData.value).to.eq(
      OWNER_TRANSACTIONS.ownerSmartContractTransaction.txData.value,
    );
    expect(ownerSmartContractTxResult.txData.data).to.eq(
      OWNER_TRANSACTIONS.ownerSmartContractTransaction.txData.data,
    );
    expect(
      ownerSmartContractTxResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(ownerSmartContractTxResult.status).to.eq("ReadyToExecute");
  });

  it("Proposes owner swap", async () => {
    const ownerSwapResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.onwerSwap,
    );

    if (ownerSwapResult.__typename !== "OwnerSwap")
      throw new Error("Expected owner swap");

    const swapData = OWNER_TRANSACTIONS.onwerSwap.metadata!.swap!;

    expect(ownerSwapResult.__typename).to.eq("OwnerSwap");
    expect(
      FountainId.isFountainId(ownerSwapIdPrefix, ownerSwapResult.transactionId),
    ).to.be.true;
    expect(ownerSwapResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(ownerSwapResult.nonce).to.be.eq(2);
    expect(ownerSwapResult.createdBy.id).to.eq(AUTH.user.id);
    expect(ownerSwapResult.swap.sellToken).to.eq(NATIVE_CURRENCY_ADDRESS);
    expect(ownerSwapResult.swap.buyToken).to.eq(TOKEN_ADDRESS);
    expect(ownerSwapResult.swap.sellAmount).to.eq(swapData.sellAmount);
    expect(ownerSwapResult.swap.buyAmount).to.eq(swapData.buyAmount);
    expect(ownerSwapResult.swap.recipient).to.eq(CONTEXT.typedSafe.address);
    expect(ownerSwapResult.swap.type).to.eq(swapData.type);
    expect(ownerSwapResult.confirmationDetails.confirmationsRequired).to.eq(1);
    expect(ownerSwapResult.status).to.eq("ReadyToExecuteLater");
  });

  it("Proposes policy update transaction", async () => {
    const policyResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.policyUpdateTransaction,
    );

    if (policyResult.__typename !== "UpdatePolicyTransaction")
      throw new Error("Expected policy update");

    expect(policyResult.__typename).to.eq("UpdatePolicyTransaction");
    expect(
      FountainId.isFountainId(
        policyUpdateTransactionIdPrefix,
        policyResult.transactionId,
      ),
    ).to.be.true;
    expect(policyResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(policyResult.nonce).to.be.eq(3);
    expect(policyResult.createdBy.id).to.eq(AUTH.user.id);
    expect(policyResult.confirmationDetails.confirmationsRequired).to.eq(1);
    expect(policyResult.status).to.eq("ReadyToExecuteLater");
  });

  it("Proposes safe ownership update transaction", async () => {
    const safeOwnershipResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.safeOwnershipUpdateTransaction,
    );

    if (safeOwnershipResult.__typename !== "SafeOwnershipUpdateTransaction")
      throw new Error("Expected safe ownership update");

    expect(safeOwnershipResult.__typename).to.eq(
      "SafeOwnershipUpdateTransaction",
    );
    expect(
      FountainId.isFountainId(
        safeOwnershipTransactionIdPrefix,
        safeOwnershipResult.transactionId,
      ),
    ).to.be.true;
    expect(safeOwnershipResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(safeOwnershipResult.nonce).to.be.eq(4);
    expect(safeOwnershipResult.createdBy.id).to.eq(AUTH.user.id);
    expect(safeOwnershipResult.confirmationDetails.confirmationsRequired).to.eq(
      1,
    );
    expect(safeOwnershipResult.newThreshold).to.eq(2);
    expect(safeOwnershipResult.ownersToAdd).to.have.all.members(NEW_OWNERS);
    expect(safeOwnershipResult.status).to.eq("ReadyToExecuteLater");
  });

  it("Proposes start automation transaction", async () => {
    const startAutomationResult = await proposeOwnerTransaction(
      OWNER_TRANSACTIONS.startAutomationTransaction,
    );

    if (startAutomationResult.__typename !== "StartAutomationTransaction")
      throw new Error("Expected start automation");

    expect(startAutomationResult.__typename).to.eq(
      "StartAutomationTransaction",
    );
    expect(startAutomationResult.safe.safeId).to.eq(AUTH.safe.safeId);
    expect(startAutomationResult.nonce).to.be.eq(5);
    expect(startAutomationResult.createdBy.id).to.eq(AUTH.user.id);
    expect(
      startAutomationResult.confirmationDetails.confirmationsRequired,
    ).to.eq(1);
    expect(startAutomationResult.status).to.eq("ReadyToExecuteLater");
  });

  it("Owner executes smart contract transaction", async () => {
    const sig = OWNER_TRANSACTIONS.ownerSmartContractTransaction.signature;
    const wallet =
      OWNER_TRANSACTIONS.ownerSmartContractTransaction.signerAddress;
    const tx = OWNER_TRANSACTIONS.ownerSmartContractTransaction;

    const safeTx = await createSafeTransaction(
      CONTEXT.chainId,
      CONTEXT.typedSafe.address,
      {
        nonce: tx.nonce,
        to: tx.txData.to,
        value: tx.txData.value.toString(),
        data: tx.txData.data,
        operation: tx.txData.operation,
      },
    );

    await expect(
      executeSafeTransaction({
        chainId: CONTEXT.chainId,
        safeAddress: CONTEXT.typedSafe.address,
        signatures: [new EthSafeSignature(wallet, sig)],
        txData: safeTx.data,
      }),
    ).to.not.be.reverted;

    expect(await CONTEXT.counterSmartContract.get()).to.eq(5n);
  });
});
