import { Tx, TxSchema } from "./types";

export const generateSimpleTransaction = async (
  transactionArgs: string,
): Promise<Tx> => {
  return TxSchema.parse(JSON.parse(transactionArgs));
};
