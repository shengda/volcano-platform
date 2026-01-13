import { FountainId } from "@fountain/common/src/FountainId";
import { sql } from "drizzle-orm";
import { timestamp, varchar } from "drizzle-orm/pg-core";

export const id = <const T extends string>(prefix: T) => ({
  id: varchar("id", { length: 32 })
    .primaryKey()
    .default(sql.raw(`next_id('${prefix}'::VARCHAR)`))
    .$type<FountainId<T>>(),
});

export const createdAt = () => ({
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const updatedAt = () => ({
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const defaultTimestamps = () => ({
  ...createdAt(),
  ...updatedAt(),
});

export const defaultSignature = () => ({
  signature: varchar("signature", { length: 96 }),
});

export const defaultColumns = <const T extends string>(prefix: T) => ({
  ...id(prefix),
  ...defaultTimestamps(),
});

export const stringLiteral = <const T extends string>(t: T) => {
  return sql<T>`${t}`;
};
