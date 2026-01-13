export type DecodeAutomationArgs = {
  throwIfEmpty?: boolean;
} & (
  | {
      skip?: false | undefined;
      chainId: string | number;
      calldata: string;
    }
  | {
      skip: true;
      chainId?: string | number | undefined;
      calldata?: string | undefined;
    }
);
