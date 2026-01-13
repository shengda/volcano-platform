import { defaultColumns } from "../../../database/helpers";
import { FountainId } from "@fountain/common/src/FountainId";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import {
  boolean,
  integer,
  json,
  pgTable,
  text,
  varchar,
} from "drizzle-orm/pg-core";

export const gelatoCheckResultIdPrefix = "gel";
export type GelatoCheckResultId = FountainId<typeof gelatoCheckResultIdPrefix>;

export const gelatoCheckResults = pgTable("gelato_check_results", {
  ...defaultColumns(gelatoCheckResultIdPrefix),
  chainId: integer("chain_id").$type<ChainId>().notNull(),
  automationManagerAddress: varchar("automation_manager_address", {
    length: 42,
  }).$type<Address>(),
  taskId: varchar("task_id", { length: 256 })
    .$type<TransactionHash>()
    .notNull(),
  safeAddress: varchar("safe_address", { length: 42 }).$type<Address>(),
  canExec: boolean("can_exec").notNull(),
  execData: json("exec_data"),
  errorMessage: text("error_message"),
});
