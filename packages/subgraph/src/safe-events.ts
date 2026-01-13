import {
  CalculatedSellAmount as CalculatedSellAmountEvent,
  PreLiquidateInfo as PreLiquidateInfoEvent,
  ReceivedTokenAmounts as ReceivedTokenAmountsEvent,
} from "../generated/templates/SafeEvent/SafeEvents";
import {
  CalculatedSellAmount,
  PreLiquidateInfo,
  ReceivedTokenAmounts,
} from "../generated/schema";

export function handleCalculatedSellAmount(
  event: CalculatedSellAmountEvent,
): void {
  let entity = new CalculatedSellAmount(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );
  entity.safe = event.address;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.taskId = event.params.taskId;
  entity.amountToSellPerStep = event.params.amountToSellPerStep;

  entity.save();
}

export function handlePreLiquidateInfo(event: PreLiquidateInfoEvent): void {
  let entity = new PreLiquidateInfo(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );

  entity.safe = event.address;
  entity.totalLiquidity = event.params.totalLiquidity;
  entity.liquidityToRemove = event.params.liquidityToRemove;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();
}

export function handleReceivedTokenAmounts(
  event: ReceivedTokenAmountsEvent,
): void {
  let entity = new ReceivedTokenAmounts(
    event.transaction.hash.concatI32(event.logIndex.toI32()),
  );

  entity.safe = event.address;
  entity.amount = event.params.amount;
  entity.tokenAddress = event.params.tokenAddress;
  entity.blockNumber = event.block.number;
  entity.blockTimestamp = event.block.timestamp;
  entity.transactionHash = event.transaction.hash;
  entity.save();
}
