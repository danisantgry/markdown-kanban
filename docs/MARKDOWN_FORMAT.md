# Markdown Task Format

`markdown-kanban` reads plain Markdown checklist items and maps them into board columns.

## Supported Lines

```md
- [ ] Draft README #todo @high
- [ ] Review workflow #doing @medium
- [x] Ship release #done @low
```

## Status Mapping

- `#todo` maps to Todo.
- `#doing` maps to Doing.
- `#done` or `[x]` maps to Done.
- Unmarked open tasks default to Todo.

## Tags And Priority

- `#tag` values can be used for filtering.
- `@high`, `@medium`, and `@low` can be used as lightweight priority markers.

## Persistence

Only supported task lines are rewritten. Surrounding notes, headings, and prose stay in the Markdown file.

## Recommended Notes Workflow

Keep project notes and task lines together:

```md
# Project Notes

Useful context can stay here.

## Tasks

- [ ] Write release notes #todo @high
- [ ] Verify build #doing @medium
```
