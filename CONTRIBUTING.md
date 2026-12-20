# Contributing to envmatch

Thanks for helping out! Bug reports, ideas and pull requests are all welcome.

## Reporting a bug

Open an [issue](https://github.com/rakshitGit99/envmatch/issues/new/choose) with:

- the command you ran
- a small `.env` / `.env.example` pair that shows the problem (**remove real secrets**)
- what you expected and what happened
- your Node.js version (`node -v`) and OS

## Development

envmatch has no dependencies. You only need Node.js 18.11 or newer.

```bash
git clone https://github.com/rakshitGit99/envmatch.git
cd envmatch
npm test
```

Run your local copy against any project:

```bash
node /path/to/envmatch/bin/envmatch.js -e .env -x .env.example
```

## Project layout

| Path | What it does |
|---|---|
| `src/parse.js` | reads dotenv files into a `Map` and reports invalid lines |
| `src/compare.js` | finds missing, extra and empty keys |
| `src/format.js` | writes values back so `parse.js` reads them unchanged |
| `src/cli.js` | command-line options, output and exit codes |
| `action.yml` | the GitHub Action |
| `test/` | tests, run with Node's built-in test runner |

## Pull requests

- Keep each pull request focused on one change.
- Add or update tests for any behavior change, and make sure `npm test` passes.
- Keep the zero-dependency rule: please don't add runtime dependencies.
- Update `README.md` and `CHANGELOG.md` if users will notice the change.
