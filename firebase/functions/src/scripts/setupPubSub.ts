import { PubSub, SchemaTypes } from "@google-cloud/pubsub";
import jsonSchema from "./schema.json";
import { hyperNativeSchemaName, hyperNativeTopicName } from "../constants";

const pubSubClient = new PubSub({
  clientOptions: {
    project_id: "fountain-platform",
  },
});

(async () => {
  await main();
})();

async function main() {
  const schemaFullName = await createOrUpdateSchema();
  await createOrIgnoreTopic(schemaFullName);
}

async function createOrIgnoreTopic(schemaName: string) {
  const [topics] = await pubSubClient.getTopics();
  let exists = false;
  for (const t of topics) {
    if (t.name.includes(hyperNativeTopicName)) exists = true;
  }
  if (exists) {
    return;
  } else {
    await pubSubClient.createTopic({
      name: hyperNativeTopicName,
      schemaSettings: {
        schema: schemaName,
        encoding: "JSON",
      },
    });
    console.log(
      `Topic ${hyperNativeTopicName} created with schema ${schemaName}.`,
    );
  }
}

async function createOrUpdateSchema() {
  // Load schema file
  const definition: string = JSON.stringify(jsonSchema);
  // Check if schema for hypernative pub/sub exists
  let exists = false;
  for await (const s of pubSubClient.listSchemas()) {
    console.log(s.name);
    if (s.name?.includes(hyperNativeSchemaName)) exists = true;
  }
  console.log("EXISTS", exists);
  let name: string;
  if (exists) {
    const schema = pubSubClient.schema(hyperNativeSchemaName);
    name = await schema.getName();
    const schemaClient = await pubSubClient.getSchemaClient();
    const [result] = await schemaClient.commitSchema({
      name,
      schema: {
        name,
        type: SchemaTypes.Avro,
        definition,
      },
    });

    console.log(`Schema ${name} committed with revision ${result.revisionId}.`);
  } else {
    const schema = await pubSubClient.createSchema(
      hyperNativeSchemaName,
      SchemaTypes.Avro,
      definition,
    );

    name = await schema.getName();
    console.log(`Schema ${name} created.`);
  }

  return name;
}
