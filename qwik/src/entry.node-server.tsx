import { createQwikRouter } from "@qwik.dev/router/middleware/node";
import { createServer, type IncomingMessage } from "node:http";
import render from "./entry.ssr";

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? "0.0.0.0";

const header = (req: IncomingMessage, name: string) =>
  [req.headers[name]].flat()[0]?.split(",")[0].trim() || undefined;

const { router, staticFile } = createQwikRouter({
  render,
  getOrigin: (req) =>
    `${header(req as IncomingMessage, "x-forwarded-proto") ?? "http"}://${header(req as IncomingMessage, "x-forwarded-host") ?? header(req as IncomingMessage, "host")}`,
});

createServer((req, res) => {
  staticFile(req, res, () => {
    router(req, res, () => {});
  });
}).listen(PORT, HOST, () => {
  console.log(`Node server listening on http://${HOST}:${PORT}`);
});
