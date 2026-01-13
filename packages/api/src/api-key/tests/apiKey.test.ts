import {
  assertSingleValue,
  buildYogaExecutor,
  graphql,
} from "../../../test/graphql";
import { buildUser } from "../../user/tests/buildUser";
import { createKey } from "@fountain/drizzle/src/api-key/database/apiKeys";
import { setConfig } from "@fountain/drizzle/src/config";
import { expect, it } from "vitest";

const executor = buildYogaExecutor();

it("returns api keys for logged in user", async () => {
  const user = await buildUser();
  const apiKey = await createKey(user.id, "Test Key");

  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const document = graphql(`
    query ApiKeys {
      apiKeys {
        id
        name
        key
      }
    }
  `);

  const result = await executor({
    document,
  });

  assertSingleValue(result);
  expect(result.data?.apiKeys).toBeDefined();
  expect(result.data?.apiKeys).toHaveLength(1);
  expect(result.data?.apiKeys[0]?.name).toEqual(apiKey.name);
  expect(result.data?.apiKeys[0]?.key).toEqual(apiKey.key);
});

it("creates a new api key", async () => {
  const user = await buildUser();
  setConfig("auth.impersonate.enabled", true);
  setConfig("auth.impersonate.email", user.email);

  const document = graphql(`
    mutation CreateApiKey($input: CreateApiKeyInput!) {
      createApiKey(input: $input) {
        id
        name
        key
      }
    }
  `);

  const result = await executor({
    document,
    variables: { input: { name: "New API Key" } },
  });

  assertSingleValue(result);
  expect(result.data?.createApiKey).toBeDefined();
  expect(result.data?.createApiKey.name).toEqual("New API Key");
  expect(result.data?.createApiKey.key).toBeDefined();
});
