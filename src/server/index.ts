import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import type { IncomingMessage } from "node:http";
import path from "node:path";
import { listTasks, seedTasks, updateTask } from "./tasks.js";

const port = Number(process.env.PORT ?? 4188);
const taskRoot = path.resolve(process.env.TASKS_DIR ?? "tasks");
const isProd = process.argv.includes("--prod");
const staticRoot = isProd ? path.resolve("dist/client") : path.resolve("src/client");

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

await seedTasks(taskRoot);

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

    if (url.pathname === "/api/tasks" && request.method === "GET") {
      response.setHeader("content-type", "application/json; charset=utf-8");
      response.end(JSON.stringify(await listTasks(taskRoot)));
      return;
    }

    if (url.pathname === "/api/tasks" && request.method === "PATCH") {
      const body = JSON.parse(await readBody(request));
      response.setHeader("content-type", "application/json; charset=utf-8");
      response.end(JSON.stringify(await updateTask(taskRoot, body)));
      return;
    }

    const requested = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = path.join(staticRoot, requested);
    if (!existsSync(filePath)) {
      response.statusCode = 404;
      response.end("Not found");
      return;
    }

    response.setHeader("content-type", mime[path.extname(filePath)] ?? "application/octet-stream");
    createReadStream(filePath).pipe(response);
  } catch (error) {
    response.statusCode = 500;
    response.setHeader("content-type", "application/json; charset=utf-8");
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`markdown-kanban running at http://127.0.0.1:${port}`);
  console.log(`Reading tasks from ${taskRoot}`);
});
