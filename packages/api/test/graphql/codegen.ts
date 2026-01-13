import { schema } from "../../src/exports";
import { CodegenConfig } from "@graphql-codegen/cli";

export default {
  generates: {
    "test/graphql/generated/": {
      schema,
      documents: ["src/**/*.test.ts", "test/**/*.ts", "src/**/tests/*.ts"],
      preset: "client",
      plugins: {
        // @ts-expect-error: `add` is a plugin, and this plugin doesn't
        // properly extend the `OutputConfig` interface.
        add: {
          content: [
            "import { Address } from '@fountain/protocol-sdk/src/types/Address';",
            "import { ChainId } from '@fountain/protocol-sdk/src/types/ChainId';",
            "import { Operation } from '@fountain/protocol-sdk/src/types/Operation';",
            "import { Email } from '@fountain/common/src/Email';",
            "import { AbiId, ContactId, InvitationId, OrganizationId, UserId, WalletId, WalletGroupId, SafeId,} from '@fountain/drizzle';",
            "import { TransactionId } from '@fountain/drizzle/src/transaction/database/getTransactions';",
          ],
        },
      },
      config: {
        scalars: {
          Address: "Address",
          ChainId: "ChainId",
          Operation: "Operation",
          BigInt: "bigint",
          Email: "Email",
          ContactId: "ContactId",
          InvitationId: "InvitationId",
          OrganizationId: "OrganizationId",
          SafeId: "SafeId",
          TransactionId: "TransactionId",
          UserId: "UserId",
          WalletId: "WalletId",
          WalletGroupId: "WalletGroupId",
        },
      },
    },
  },
  hooks: { afterAllFileWrite: ["prettier --write"] },
} as const satisfies CodegenConfig;
