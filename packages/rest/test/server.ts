import app from "../src/server";
import request from "supertest";

export const buildExpressExecutor = () => {
  return {
    fetch: async (url: string, options: RequestInit = {}) => {
      const initReq = request(app);
      const response = await initReq[options.method?.toLowerCase() ?? "get"](
        url,
      )
        .send(options.body)
        .set(options.headers ?? {});

      return new Response(JSON.stringify(response.body), {
        status: response.status,
        headers: response.headers,
      });
    },
  };
};
