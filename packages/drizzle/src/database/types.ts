import { customType } from "drizzle-orm/pg-core";

export const unconstrainedBigInt = customType<{
  data: bigint;
  driverData: string;
}>({
  dataType() {
    return "unconstrained_bigint";
  },
  toDriver(value: bigint): string {
    return value.toString();
  },
  fromDriver(value: string): bigint {
    return BigInt(value);
  },
});
