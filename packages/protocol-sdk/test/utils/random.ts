import { Wallet, hexlify, randomBytes } from "ethers";
import { Address } from "../../src/types/Address";

export function randomHexBytes(length: number): string {
  return hexlify(randomBytes(length));
}

export function randomBytes32(): string {
  return randomHexBytes(32);
}

export function randomAddress(): Address {
  return Address.ofStringOrThrow(Wallet.createRandom().address);
}
