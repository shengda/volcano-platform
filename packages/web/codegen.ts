import { schema } from "@fountain/api";
import { CodegenConfig } from "@graphql-codegen/cli";

export default {
  schema,
  documents: ["src/**/*.tsx", "src/**/*.ts"],
  generates: {
    "./src/gql/relay/generated/schema.graphql": {
      plugins: ["schema-ast"],
      config: {
        includeDirectives: true,
      },
    },
    "./src/gql/generated/": {
      preset: "client",
      plugins: {
        // @ts-expect-error: `add` is a plugin, and this plugin doesn't
        // properly extend the `OutputConfig` interface.
        add: {
          content: [
            "import { Address } from '@fountain/protocol-sdk/src/types/Address';",
            "import { ChainId } from '@fountain/protocol-sdk/src/types/ChainId';",
            "import { Email } from '@fountain/common/src/Email';",
            "import { TransactionHash } from '@fountain/protocol-sdk/src/types/TransactionHash';",
          ],
        },
      },
      config: {
        scalars: {
          Address: "Address",
          ChainId: "ChainId",
          BigInt: "bigint",
          Email: "Email",
          AbiId: "string",
          ContactId: "string",
          InvitationId: "string",
          OrganizationId: "string",
          SafeId: "string",
          TransactionId: "string",
          TransactionHash: "TransactionHash",
          UserId: "string",
          WalletId: "string",
          WalletGroupId: "string",
          DateTime: "string",
        },
      },
      presetConfig: {
        fragmentMasking: false,
      },
    },
    "./src/gql/generated/msw.ts": {
      plugins: ["typescript", "typescript-operations", "typescript-msw"],
    },
  },
  hooks: { afterAllFileWrite: ["prettier --write"] },
} as const satisfies CodegenConfig;
