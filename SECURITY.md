# Security Policy

## Supported Versions

The current `main` branch and latest GitHub release receive security fixes.

## Reporting a Vulnerability

Please report vulnerabilities through a private GitHub security advisory when possible.

## Local Data Model

`markdown-kanban` reads and writes local Markdown task files. Contributors should avoid:

- sending task data to remote services
- rewriting non-task Markdown unexpectedly
- following untrusted paths outside the configured task folder
- exposing local notes in logs
