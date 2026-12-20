# Changelog

## Unreleased

- Security: `--json` output no longer includes the text of invalid lines (it could contain a secret); only line numbers are reported
- Added Code of Conduct, security policy and pull request template

## 0.2.0

- New `--fix` (`-f`) option: appends missing keys to the env file using the example's values, or creates the env file if it doesn't exist. Existing values are never changed.
- New GitHub Action (`uses: rakshitGit99/envmatch@v0.2.0`)
- Parser: `\\` inside double-quoted values now reads as a single backslash
- `--json` output includes a `fixed` list
- Added CONTRIBUTING guide and issue templates

## 0.1.0

- First release: compare `.env` with `.env.example` and report missing, extra and empty keys
- `--strict`, `--json` and `--quiet` modes
- Parser supports `export`, quoted and multi-line values, and inline comments
