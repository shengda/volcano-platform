import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";

import { ethers } from "hardhat";
import { deployErc20Contract } from "@fountain/solidity/test/utils/deploy";
import { expect } from "chai";
import { randomAddress } from "@fountain/solidity";

import { HDNodeWallet, Wallet, parseEther } from "ethers";
import { validateRecentlyReceived } from "@fountain/web3-functions/web3-functions/automation-manager/resolvers/receivedRecently";

describe("ReceivedRecently", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let SNAPSHOT_ID!: unknown;

  before(async () => {
    PROVIDER = ethers.provider;
    OWNERS = Array.from({ length: 5 }, () => Wallet.createRandom(PROVIDER));

    await Promise.all(
      OWNERS.map((owner) => {
        return PROVIDER.send("hardhat_setBalance", [
          owner.address,
          "0x" + parseEther("100000").toString(16),
        ]);
      }),
    );

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  it("consecutive transfers", async () => {
    const erc20Token = await deployErc20Contract(
      OWNERS.map((owner) => owner.address),
      OWNERS.map(() => parseEther("10")),
      OWNERS[0],
    );
    const receiver = randomAddress();
    for (let i = 0; i < 5; i++) {
      await (await erc20Token.transfer(receiver, parseEther("1"))).wait();
    }

    const fiveInLastTen = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: erc20Token.target,
        receiver,
        amount: parseEther("5").toString(),
        blockDiff: 10,
      }),
      PROVIDER,
    );

    expect(fiveInLastTen).to.be.true;

    const sixInLastTen = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: erc20Token.target,
        receiver,
        amount: parseEther("6").toString(),
        blockDiff: 10,
      }),
      PROVIDER,
    );

    expect(sixInLastTen).to.be.false;

    const fiveInLastFive = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: erc20Token.target,
        receiver,
        amount: parseEther("5").toString(),
        blockDiff: 5,
      }),
      PROVIDER,
    );

    expect(fiveInLastFive).to.be.true;

    const fiveInLastFour = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: erc20Token.target,
        receiver,
        amount: parseEther("5").toString(),
        blockDiff: 4,
      }),
      PROVIDER,
    );

    expect(fiveInLastFour).to.be.false;
  });

  it("not all same token and not all same recipient", async () => {
    const goodErc20Token = await deployErc20Contract(
      OWNERS.map((owner) => owner.address),
      OWNERS.map(() => parseEther("10")),
      OWNERS[0],
    );
    const badErc20Token = await deployErc20Contract(
      OWNERS.map((owner) => owner.address),
      OWNERS.map(() => parseEther("10")),
      OWNERS[0],
    );
    const receiver = randomAddress();
    const wrongReceiverOne = randomAddress();
    const wrongReceiverTwo = randomAddress();
    // 1
    await (await goodErc20Token.transfer(receiver, parseEther("1"))).wait();
    // 2
    await (
      await badErc20Token.transfer(wrongReceiverOne, parseEther("1"))
    ).wait();
    // 3
    await (
      await badErc20Token.transfer(wrongReceiverTwo, parseEther("1"))
    ).wait();
    // 4
    await (
      await goodErc20Token.transfer(wrongReceiverOne, parseEther("1"))
    ).wait();
    // 5
    await (
      await goodErc20Token.transfer(wrongReceiverTwo, parseEther("1"))
    ).wait();
    // 6
    await (
      await goodErc20Token.transfer(receiver, parseEther("1.49999999"))
    ).wait();

    const oneFiveInLastOne = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: parseEther("1.5").toString(),
        blockDiff: 1,
      }),
      PROVIDER,
    );

    expect(oneFiveInLastOne).to.be.false;

    const oneFourInLastOne = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: parseEther("1.4").toString(),
        blockDiff: 1,
      }),
      PROVIDER,
    );

    expect(oneFourInLastOne).to.be.true;

    const twoInLastFive = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: parseEther("2").toString(),
        blockDiff: 5,
      }),
      PROVIDER,
    );

    expect(twoInLastFive).to.be.false;

    const twoInLastSix = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: parseEther("2").toString(),
        blockDiff: 6,
      }),
      PROVIDER,
    );

    expect(twoInLastSix).to.be.true;

    const twoWrongInLastSix = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: badErc20Token.target,
        receiver,
        amount: parseEther("2").toString(),
        blockDiff: 6,
      }),
      PROVIDER,
    );

    expect(twoWrongInLastSix).to.be.false;
  });

  it("precision test", async () => {
    const goodErc20Token = await deployErc20Contract(
      OWNERS.map((owner) => owner.address),
      OWNERS.map(() => parseEther("10")),
      OWNERS[0],
    );

    const receiver = randomAddress();

    await (await goodErc20Token.transfer(receiver, "1")).wait();
    await (await goodErc20Token.transfer(receiver, "2")).wait();
    await (await goodErc20Token.transfer(receiver, "3")).wait();

    const sixTest = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: "6",
        blockDiff: 3,
      }),
      PROVIDER,
    );

    expect(sixTest).to.be.true;
    const sevenTest = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: "7",
        blockDiff: 3,
      }),
      PROVIDER,
    );

    expect(sevenTest).to.be.false;
    const fiveTest = await validateRecentlyReceived(
      JSON.stringify({
        tokenAddress: goodErc20Token.target,
        receiver,
        amount: "5",
        blockDiff: 3,
      }),
      PROVIDER,
    );

    expect(fiveTest).to.be.true;
  });
});
