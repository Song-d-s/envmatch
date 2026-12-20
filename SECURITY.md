# Security Policy

## Supported versions

Security fixes are released for the latest minor version only.

| Version | Supported |
|---|---|
| 0.2.x | ✅ |
| < 0.2 | ❌ |

## Reporting a vulnerability

**Please don't open a public issue for security problems.**

Report it privately instead: go to the [Security tab](https://github.com/rakshitGit99/envmatch/security) of this repository and click **Report a vulnerability**. Include:

- what the problem is and how it could be exploited
- steps or sample files to reproduce it (never include real secrets)
- the envmatch and Node.js versions you used

You can expect a first reply within 7 days. Once a fix is ready, it will be released and the report credited (unless you'd rather stay anonymous).

## Scope

envmatch reads `.env` files, and with `--fix` it appends to them. It never sends data anywhere. Problems such as envmatch printing secret **values**, writing outside the given file, or crashing on crafted input are in scope.
