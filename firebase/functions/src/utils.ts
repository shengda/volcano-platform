import { SafeSignature } from "./types";

// this is a duplicate of the helper from @gnosis.pm/safe-contracts
// was getting some errors with ethers 6 vs 5 (dep errors) so just copied it locally
export const buildSignatureBytes = (signatures: SafeSignature[]): string => {
  signatures.sort((left, right) =>
    left.signer.toLowerCase().localeCompare(right.signer.toLowerCase()),
  );
  let signatureBytes = "0x";
  for (const sig of signatures) {
    signatureBytes += sig.data.slice(2);
  }
  return signatureBytes;
};
