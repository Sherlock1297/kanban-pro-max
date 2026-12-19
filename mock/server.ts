/**
 * The mock upstream on :4000: json-server for the REST collections, plus one
 * route json-server cannot have, `POST /demo/reset` ("Settings → Reset demo data").
 *
 *   bun mock/server.ts
 *
 * json-server runs in this process on an internal port and reloads `db.json` whenever
 * the file changes, so a reset only rewrites the file and waits for the reload.
 */
import { type IncomingMessage, createServer } from "node:http";

import { DB_PATH, writeSeed } from "./seed";

const PORT = Number(process.env.MOCK_PORT ?? 4000);
const JSON_SERVER_PORT = PORT + 1;
const JSON_SERVER = `http://127.0.0.1:${JSON_SERVER_PORT}`;

// json-server is a CLI: start it in-process, so stopping this script stops it too.
process.argv = [
  process.argv[0] ?? "bun",
  "json-server",
  DB_PATH,
  "--port",
  String(JSON_SERVER_PORT),
  "--host",
  "127.0.0.1",
];
// A computed specifier: the package ships no types for its CLI entry.
const jsonServerCli = "json-server/lib/bin.js";
await import(jsonServerCli);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits until json-server serves the seed written at `seededAt`. */
async function waitForReload(seededAt: string) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const meta = await fetch(`${JSON_SERVER}/meta`)
      .then((response) =>
        response.ok ? (response.json() as Promise<{ seededAt?: string }>) : null,
      )
      .catch(() => null);
    if (meta?.seededAt === seededAt) return true;
    await sleep(100);
  }
  return false;
}

async function readBody(request: IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

// Hop-by-hop headers and the ones fetch() recomputes.
const SKIPPED_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "content-encoding",
  "transfer-encoding",
]);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    const method = request.method ?? "GET";

    if (url.pathname === "/demo/reset") {
      if (method !== "POST") return void response.writeHead(405).end();
      const { meta } = writeSeed();
      const reloaded = await waitForReload(meta.seededAt);
      response.writeHead(reloaded ? 200 : 503, { "Content-Type": "application/json" });
      return void response.end(
        JSON.stringify(reloaded ? meta : { error: "json-server did not reload the seed" }),
      );
    }

    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) {
      if (value !== undefined && !SKIPPED_HEADERS.has(name)) headers.set(name, String(value));
    }
    const hasBody = method !== "GET" && method !== "HEAD";
    const upstream = await fetch(`${JSON_SERVER}${url.pathname}${url.search}`, {
      method,
      headers,
      body: hasBody ? await readBody(request) : undefined,
      redirect: "manual",
    });

    const responseHeaders: Record<string, string> = {};
    upstream.headers.forEach((value, name) => {
      if (!SKIPPED_HEADERS.has(name)) responseHeaders[name] = value;
    });
    response.writeHead(upstream.status, responseHeaders);
    response.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error(error);
    response.writeHead(502).end();
  }
}).listen(PORT, () => {
  console.log(`Mock API on http://localhost:${PORT} (reset: POST /demo/reset)`);
});
