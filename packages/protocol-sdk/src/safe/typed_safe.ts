import Safe from "@safe-global/protocol-kit";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";

/**
 * Wrapper around the {@link Safe} type, which provides a more strongly-typed
 * API.
 */
export class TypedSafe {
  constructor(
    readonly address: Address,
    readonly chainId: ChainId,
    readonly safe: Safe,
  ) {}

  /**
   * Gets the owners of the held {@link Safe}, as an array of {@link Address}es.
   *
   * @throws if any addresses fetched from the held {@link Safe} are invalid.
   */
  getOwners(): Promise<readonly Address[]> {
    return this.safe
      .getOwners()
      .then((ownerStrs: readonly string[]): readonly Address[] => {
        // Convert address strings into `Address`es, throwing if any are invalid
        const addresses: Address[] = [];
        const invalidAddresses: string[] = [];
        for (const addressStr of ownerStrs) {
          const addr = Address.ofString(addressStr);

          if (addr === undefined) {
            invalidAddresses.push(addressStr);
            continue;
          }

          addresses.push(addr);
        }

        if (invalidAddresses.length > 0) {
          throw new Error(
            `Cannot determine safe owners: Owner addresses are invalid: ${JSON.stringify(
              { invalidAddresses },
            )}`,
          );
        }

        return addresses;
      });
  }
}
