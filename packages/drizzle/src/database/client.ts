import { config } from "../config";
import postgres from "postgres";

let instance: ReturnType<typeof createClient> | undefined;

type ClientConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

export function createClient(clientConfig?: ClientConfig) {
  return clientConfig
    ? postgres(clientConfig)
    : postgres({
        host: config("database.host"),
        port: config("database.port"),
        user: config("database.user"),
        password: config("database.password"),
        database: config("database.name"),
      });
}

export function getClient() {
  if (instance === undefined) {
    instance = createClient();
    return instance;
  }

  return instance;
}

export function setClient(client: ReturnType<typeof createClient>) {
  instance = client;
}
