import { AuthUser, getAuthUser } from "../auth/getAuthUser";
import { resolvers } from "./generated/resolvers.generated";
import { typeDefs } from "./generated/typeDefs.generated";
import { createSchema, createYoga } from "graphql-yoga";

export type GraphQLContext = {
  authInfo: AuthUser;
};

export const yoga = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  context: async ({ request }) => {
    const auth = request.headers.get("Authorization") ?? "";
    const [, accessToken] = auth.split(" ");
    const authInfo = await getAuthUser(accessToken);
    return { authInfo };
  },
});
