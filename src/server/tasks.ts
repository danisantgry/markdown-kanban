import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type TaskStatus = "todo" | "doing" | "done";

export type MarkdownTask = {
  id: string;
  file: string;
  line: number;
  text: string;
  status: TaskStatus;
  priority?: string;
  tags: string[];
  checked: boolean;
};

const taskPattern = /^(\s*)-\s+\[( |x|X)\]\s+(.+)$/;

export function parseTaskLine(file: string, line: number, input: string): MarkdownTask | undefined {
  const match = input.match(taskPattern);
  if (!match) return undefined;

  const checked = match[2].toLowerCase() === "x";
  const rawText = match[3].trim();
  const tags = [...rawText.matchAll(/#([a-zA-Z0-9_-]+)/g)].map((item) => item[1].toLowerCase());
  const priority = rawText.match(/@([a-zA-Z0-9_-]+)/)?.[1];
  const status = checked ? "done" : tags.includes("doing") ? "doing" : "todo";

  return {
    id: `${file}:${line}`,
    file,
    line,
    text: rawText.replace(/\s+#(todo|doing|done)\b/g, "").trim(),
    status,
    priority,
    tags,
    checked
  };
}

export async function listTasks(root: string): Promise<MarkdownTask[]> {
  await mkdir(root, { recursive: true });
  const files = (await readdir(root)).filter((file) => file.endsWith(".md"));
  const tasks: MarkdownTask[] = [];

  for (const file of files) {
    const lines = (await readFile(path.join(root, file), "utf8")).split(/\r?\n/);
    lines.forEach((lineText, index) => {
      const task = parseTaskLine(file, index + 1, lineText);
      if (task) tasks.push(task);
    });
  }

  return tasks;
}

export function updateTaskLine(original: string, status: TaskStatus, text: string): string {
  const match = original.match(taskPattern);
  if (!match) throw new Error("Line is not a Markdown task.");
  const checked = status === "done" ? "x" : " ";
  const statusTag = status === "todo" ? "#todo" : status === "doing" ? "#doing" : "#done";
  const cleaned = text.replace(/\s+#(todo|doing|done)\b/g, "").trim();
  return `${match[1]}- [${checked}] ${cleaned} ${statusTag}`;
}

export async function updateTask(root: string, task: Pick<MarkdownTask, "file" | "line" | "status" | "text">): Promise<MarkdownTask[]> {
  const filePath = path.join(root, task.file);
  const lines = (await readFile(filePath, "utf8")).split(/\r?\n/);
  const index = task.line - 1;
  if (!lines[index]) throw new Error("Task line not found.");
  lines[index] = updateTaskLine(lines[index], task.status, task.text);
  await writeFile(filePath, lines.join("\n"), "utf8");
  return listTasks(root);
}

export async function seedTasks(root: string): Promise<void> {
  await mkdir(root, { recursive: true });
  const starter = path.join(root, "tasks.md");
  try {
    await readFile(starter, "utf8");
  } catch {
    await writeFile(starter, [
      "# Tasks",
      "",
      "- [ ] Draft project README #todo @high",
      "- [ ] Review local workflow #doing @medium",
      "- [x] Create Markdown task file #done @low",
      ""
    ].join("\n"), "utf8");
  }
}
