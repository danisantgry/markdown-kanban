# markdown-kanban

`markdown-kanban` is a local-first Kanban board powered by plain Markdown task lists. It reads `.md` files from a task folder, turns task lines into cards, and writes edits back to Markdown.

## Features

- Reads Markdown task lines from local files.
- Supports Todo, Doing, and Done columns.
- Drag cards between columns.
- Edit task text inline.
- Filter by text, tag, or priority.
- Keeps your task data local.

## Task Format

```md
- [ ] Draft README #todo @high
- [ ] Review local workflow #doing @medium
- [x] Create Markdown task file #done @low
```

See [`docs/MARKDOWN_FORMAT.md`](docs/MARKDOWN_FORMAT.md) for status mapping, tags, priorities, and persistence rules.

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:4188
```

By default the app reads from `./tasks`. You can point it at another folder:

```bash
set TASKS_DIR=C:\Users\you\Notes
npm run dev
```

## Safety

Only Markdown task lines are rewritten. Other text in the file is left in place.

## Roadmap

- Create new tasks from the UI.
- Multi-file selector.
- Git-friendly change preview.
