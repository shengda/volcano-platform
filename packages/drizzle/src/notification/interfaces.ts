export type FormattedTransferDetails = Readonly<{
  fromAddress: string;
  fromAddressTrunc: string;
  fromName: string | null;
  toAddress: string;
  toAddressTrunc: string;
  toName: string | null;
  value: string;
  symbol: string;
}>;
