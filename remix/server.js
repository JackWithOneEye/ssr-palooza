import { createRequestHandler } from "@react-router/express";
import express from "express";

const app = express();
app.disable("x-powered-by");
// Read the client's protocol and host from X-Forwarded-* when a proxy on a private network sends them,
// so that React Router's origin check accepts forms posted through an HTTPS proxy.
app.set("trust proxy", "loopback, linklocal, uniquelocal");
app.use("/assets", express.static("build/client/assets", { immutable: true, maxAge: "1y" }));
app.use(express.static("build/client", { maxAge: "1h" }));
app.all("/{*splat}", createRequestHandler({ build: await import("./build/server/index.js") }));

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
