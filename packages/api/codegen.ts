import { defineConfig } from "@eddeee888/gcg-typescript-resolver-files";
import type { CodegenConfig } from "@graphql-codegen/cli";

const CONFIG = defineConfig(
  {
    // TODO: figure out how to enable this without fucking up the Transaction stuff.
    fixObjectTypeResolvers: "disabled",
    typeDefsFilePath: "graphql/generated/typeDefs.generated.ts",
    resolverMainFile: "graphql/generated/resolvers.generated.ts",
    resolverTypesPath: "graphql/generated/types.generated.ts",
    typesPluginsConfig: {
      contextType: "..#GraphQLContext",
    },
    add: {
      "graphql/generated/types.generated.ts": {
        content: [
          "import { Address } from '@fountain/protocol-sdk/src/types/Address';",
          "import { ChainId } from '@fountain/protocol-sdk/src/types/ChainId';",
          "import { Operation } from '@fountain/protocol-sdk/src/types/Operation';",
          "import { Email } from '@fountain/common/src/Email';",
          "import { AbiId, ContactId, InvitationId, OrganizationId, UserId, WalletId, WalletGroupId, SafeId,} from '@fountain/drizzle';",
          "import { TransactionId } from '@fountain/drizzle/src/transaction/database/getTransactions';",
          "import { TemplateId } from '@fountain/drizzle/src/template/database/schema';",
        ],
      },
    },
    scalarsModule: false,
    scalarsOverrides: {
      Address: {
        type: "Address",
      },
      ChainId: {
        type: "ChainId",
      },
      Operation: {
        type: "Operation",
      },
      BigInt: {
        type: "bigint",
      },
      Email: {
        type: "Email",
      },
      AbiId: {
        type: "AbiId",
      },
      ContactId: {
        type: "ContactId",
      },
      InvitationId: {
        type: "InvitationId",
      },
      OrganizationId: {
        type: "OrganizationId",
      },
      SafeId: {
        type: "SafeId",
      },
      TransactionId: {
        type: "TransactionId",
      },
      TemplateId: {
        type: "TemplateId",
      },
      UserId: {
        type: "UserId",
      },
      WalletId: {
        type: "WalletId",
      },
      WalletGroupId: {
        type: "WalletGroupId",
      },
    },
  },
  { schema: "src/**/*.graphql" },
);

export default {
  generates: {
    "src/": {
      ...CONFIG,
    },
  },

  hooks: { afterAllFileWrite: ["prettier --write"] },
} satisfies CodegenConfig;
