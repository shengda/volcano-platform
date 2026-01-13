import { getClient } from "./client";
import * as schema from "./schema";
import { type DrizzleConfig } from "drizzle-orm";
import { drizzle as baseDrizzle } from "drizzle-orm/postgres-js";

export function drizzle(config: DrizzleConfig<typeof schema> = {}) {
  return baseDrizzle(getClient(), { schema, ...config });
}

export function endClient() {
  return getClient().end();
}
