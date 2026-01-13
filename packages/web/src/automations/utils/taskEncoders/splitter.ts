import { getAddressFromAddressType } from "../../../utils/addresses";
import {
  SplitterIndividualRecipient,
  TransactionBuilderSplitterTask,
} from "../../transaction-builder/tasks-editor/tasks.types";
import {
  NATIVE_CURRENCY_ADDRESS,
  Tx,
  getProviderOrThrow,
  Operation,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { IERC20__factory } from "@fountain/solidity";
import BN from "bignumber.js";
import { Provider } from "ethers";
import { encodeMulti } from "ethers-multisend";

const buildIndividualSplitterTx = async (
  recipient: SplitterIndividualRecipient,
  provider: Provider,
  isInstant: boolean,
  safeAddress?: Address,
) => {
  // RECIPIENT ADDRESS
  const recipientAddress = getAddressFromAddressType(recipient.recipient);
  if (!recipientAddress) throw new Error("Missing recipient address");

  // TOKEN
  const token = Address.ofStringOrThrow(recipient.token.address);

  const isEthTransfer = token === NATIVE_CURRENCY_ADDRESS;

  // AMOUNT

  /**
   * Gets the unadjusted amount (ie before carry or transaction charge)
   * Just how much each investor gets
   */

  const getUnadjustedAmount = (
    recipient: SplitterIndividualRecipient,
    fullValue?: bigint,
  ) => {
    if (recipient.transferAmount.type === "raw") {
      const decimals = recipient.token.decimals;
      return new BN(recipient.transferAmount.value).shiftedBy(decimals);
    } else {
      if (!fullValue)
        throw new Error(
          "Only raw transfer amounts are supported for automations (fullValue required)",
        ); // percentages in automations for transfers not yet supported
      let decimalVal;
      if (recipient.transferAmount.type === "percentage") {
        decimalVal =
          Number(parseFloat(recipient.transferAmount.value).toFixed(8)) / 100;
      } else {
        decimalVal = Number(
          parseFloat(recipient.transferAmount.value).toFixed(8),
        );
      }
      if (isNaN(decimalVal) || decimalVal < 0 || decimalVal > 1)
        throw new Error("invalid percentage");
      return new BN(fullValue.toString()).multipliedBy(decimalVal);
    }
  };

  /**
   * Adjusts the amount for the carry charge (ie VC fund can keep some of the amount)
   */
  const adjustForCarry = (
    recipient: SplitterIndividualRecipient,
    amount: BN,
  ) => {
    if (!recipient.carryCharge || !recipient.carryCharge.value) return amount;
    let carryChargeValue;
    if (recipient.carryCharge?.type === "percentage") {
      carryChargeValue =
        Number(parseFloat(recipient.carryCharge.value).toFixed(8)) / 100;
    } else if (recipient.carryCharge?.type === "fraction") {
      const [numerator, denominator] = recipient.carryCharge.value
        .split("/")
        .map(Number);
      if (
        numerator === undefined ||
        denominator === undefined ||
        isNaN(numerator) ||
        isNaN(denominator) ||
        denominator === 0
      ) {
        throw new Error("Invalid fraction format");
      }
      carryChargeValue = numerator / denominator;
    } else {
      throw new Error("Invalid carry charge type");
    }
    return amount.multipliedBy(1 - carryChargeValue);
  };

  /**
   * Can make the investors pay for gas
   */
  const adjustForCharge = (
    recipient: SplitterIndividualRecipient,
    amount: BN,
  ) => {
    if (
      !recipient.transactionCharge ||
      !recipient.transactionCharge.value ||
      recipient.transactionCharge.value === "0"
    )
      return amount;
    if (recipient.transactionCharge.type !== "raw")
      throw new Error("Invalid transaction charge type");
    const decimals = recipient.token.decimals;
    return amount.minus(
      new BN(recipient.transactionCharge.value).shiftedBy(decimals),
    );
  };

  let fullValue = undefined as bigint | undefined;
  if (isEthTransfer) {
    if (isInstant) {
      if (!safeAddress) {
        throw new Error("Safe address is required for instant transfers");
      }
      fullValue = await provider.getBalance(safeAddress);
    }
    const unadjustedAmount = getUnadjustedAmount(recipient, fullValue);
    const adjustedForCarry = adjustForCarry(recipient, unadjustedAmount);
    const adjustedForCharge = adjustForCharge(recipient, adjustedForCarry);
    if (adjustedForCharge.isLessThanOrEqualTo(0))
      throw new Error("Invalid amount");
    return {
      to: recipientAddress,
      value: adjustedForCharge.toFixed(0).toString(),
      data: "0x",
    };
  }
  // token transfer
  if (isInstant) {
    if (!safeAddress) {
      throw new Error("Safe address is required for instant transfers");
    }
    fullValue = await IERC20__factory.connect(
      recipient.token.address,
      provider,
    ).balanceOf(safeAddress);
  }
  const unadjustedAmount = getUnadjustedAmount(recipient, fullValue);
  const adjustedForCarry = adjustForCarry(recipient, unadjustedAmount);
  const adjustedForCharge = adjustForCharge(recipient, adjustedForCarry);
  if (adjustedForCharge.isLessThanOrEqualTo(0))
    throw new Error("Invalid amount");
  const preppedData = IERC20__factory.createInterface().encodeFunctionData(
    "transfer",
    [recipientAddress, adjustedForCharge.toFixed(0).toString()],
  );

  return {
    to: token,
    data: preppedData,
    value: "0",
  };
};

export const makeSplitterTx = async ({
  task,
  safeAddress,
  chainId,
  isInstant,
}: {
  task: TransactionBuilderSplitterTask;
  safeAddress?: Address;
  chainId: ChainId;
  isInstant: boolean;
}): Promise<Tx> => {
  if (!task.data) throw new Error("Missing data for smart contract task");
  const provider = getProviderOrThrow(chainId);
  const txs = await Promise.all(
    task.data.map(
      async (recipient) =>
        await buildIndividualSplitterTx(
          recipient,
          provider,
          isInstant,
          safeAddress,
        ),
    ),
  );

  const encodedMultis = encodeMulti(txs);
  return {
    ...encodedMultis,
    to: Address.ofStringOrThrow(encodedMultis.to),
    operation: Operation.DelegateCall,
  };
};
