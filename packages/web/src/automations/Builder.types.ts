//
// #region TriggerTypes {{{
//

export enum TriggerType {
  Prices = "prices",
  Balances = "balances",
}

export enum TriggerWhen {
  LessThan = "lessThan",
  GreaterThan = "greaterThan",
  WithinRange = "withinRange",
}

export enum TriggerBalanceAccountType {
  Balances = "balances",
  Wallet = "wallet",
}

//
// #endregion TriggerTypes }}}
// #region TaskTypes {{{
//

export enum TaskType {
  Transfer = "transfer",
  Swap = "swap",
}
