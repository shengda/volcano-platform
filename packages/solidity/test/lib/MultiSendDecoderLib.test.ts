import { ethers } from "hardhat";
import {
  deployErc20Contract,
  deployExposedMultiSpendDecoderLib,
} from "../utils/deploy";
import { randomAddress } from "../utils/random";
import { MetaTransaction, OperationType, encodeMulti } from "ethers-multisend";
import { expect } from "chai";

describe("MultiSendDecoderLib", () => {
  beforeEach(async () => {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });
  it("should successfully handle a single multi call transaction", async () => {
    const context = await deployExposedMultiSpendDecoderLib();
    const target = randomAddress();
    const target2 = randomAddress();
    const targetSendAmount1 = 5;
    const targetSendAmount2 = 6;
    const tokenContract = await deployErc20Contract([target], [1000n]);
    const transferData1 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target, targetSendAmount1],
    );
    const token = await tokenContract.getAddress();
    const transaction1: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData1,
      operation: OperationType.DelegateCall, // delegate call because this operation is what's called by the multi send contract
    };
    const transferData2 = tokenContract.interface.encodeFunctionData(
      "transfer",
      [target2, targetSendAmount2],
    );
    const transaction2: MetaTransaction = {
      to: token,
      value: "0x00",
      data: transferData2,
      operation: OperationType.DelegateCall, // delegate call
    };
    const encodeMultiData = encodeMulti([transaction1, transaction2]);

    const data = encodeMultiData.data;
    // https://github.com/safe-global/safe-smart-account/blob/main/contracts/libraries/MultiSend.sol#L35 start at 0x20
    const response = await context.decodeTransactions(data, 2);
    expect(response.length).to.eql(2);
    expect(response[0][0].toString()).to.eql(
      OperationType.DelegateCall.toString(),
    );
    expect(response[0][1]).to.eql(token);
    expect(response[0][2].toString()).to.eql("0");
    expect(response[0][3]).to.eql(transferData1);
    expect(response[1][0].toString()).to.eql(
      OperationType.DelegateCall.toString(),
    );
    expect(response[1][1]).to.eql(token);
    expect(response[1][2].toString()).to.eql("0");
    expect(response[1][3]).to.eql(transferData2);
  });
});
