import { pgEnum } from "drizzle-orm/pg-core";

export const rolesEnum = pgEnum("roles", [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "USER",
]);
