# Contributing to markdown-kanban

Thanks for considering a contribution. `markdown-kanban` is local-first and Markdown-backed, so changes should preserve user files carefully.

## Local Setup

```bash
npm install
npm run lint
npm run build
npm test
```

## Contribution Ideas

- Add new task creation from the UI.
- Add multi-file filtering.
- Improve Markdown preservation tests.
- Add keyboard shortcuts for moving tasks.

## Data Safety Guidelines

- Preserve non-task Markdown content.
- Keep writes local and explicit.
- Add tests for any Markdown rewriting behavior.
