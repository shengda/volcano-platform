import { getAddress, hexlify, randomBytes } from "ethers";
export function randomHexBytes(length: number): string {
  return hexlify(randomBytes(length));
}

export function randomBytes32(): string {
  return randomHexBytes(32);
}

export function randomAddress(): string {
  return getAddress(randomHexBytes(20));
}
