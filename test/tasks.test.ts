import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { listTasks, parseTaskLine, updateTask } from "../src/server/tasks.js";

describe("markdown-kanban tasks", () => {
  it("parses supported Markdown task lines", () => {
    const task = parseTaskLine("tasks.md", 3, "- [ ] Ship README #doing @high");
    expect(task?.status).toBe("doing");
    expect(task?.priority).toBe("high");
  });

  it("updates one task line and preserves the file", async () => {
    const root = path.join(os.tmpdir(), `markdown-kanban-${Date.now()}-${Math.random()}`);
    await mkdir(root, { recursive: true });
    const file = path.join(root, "tasks.md");
    await writeFile(file, "# Tasks\n\n- [ ] Draft README #todo @high\n");
    const [task] = await listTasks(root);
    expect(task).toBeDefined();
    if (!task) throw new Error("Expected a parsed task.");
    await updateTask(root, { ...task, status: "done", text: "Draft README @high" });
    const updated = await readFile(file, "utf8");
    expect(updated).toContain("- [x] Draft README @high #done");
  });
});
