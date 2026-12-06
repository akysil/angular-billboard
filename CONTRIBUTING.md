# Contributing

Thanks for helping! angular-billboard is a deliberately thin Angular wrapper around [billboard.js](https://naver.github.io/billboard.js/): billboard.js options go in, the billboard.js chart instance comes out. Please keep changes in that spirit.

## Picking an issue

Start with the oldest [open issue that is not blocked and not assigned](https://github.com/akysil/angular-billboard/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+-is%3Ablocked+sort%3Acreated-asc). An issue shows as blocked until the issues it depends on are closed. Comment on the issue to claim it before you start.

## Workflow

1. Open or pick an issue first, so the change is agreed before you write it.
2. Open a pull request against `main`, or against `vN.x` to backport a fix to an older release line.
3. Add or update tests. CI must pass before merging.
4. If the change affects the published package, add a changeset with `npx changeset` and commit the generated file in `.changeset/`. Pick `patch` for fixes and `minor` for features, never `major`: the major version always equals the Angular major version of the release line. Docs, demo and tooling changes need no changeset.

## Releases

Each Angular major is a release line. `main` carries the newest; an older line gets a `vN.x` maintenance branch only when a fix for it is needed. A maintainer creates it from that line's latest release tag `vN.x.y`. To backport a fix, ask on its issue for the branch if it doesn't exist yet, then open the pull request against it.

Releases are made with [Changesets](https://github.com/changesets/changesets). After changesets land on `main` or a `vN.x` branch, a "version packages" pull request collects them, bumps the version and updates `projects/angular-billboard/CHANGELOG.md`. Merging that pull request publishes the version to npm, under `latest` from `main` or `ngN` from a `vN.x` branch, then tags the release `vN.x.y` and creates a GitHub Release with the built demo attached. The demo site is then rebuilt from the demos attached to the GitHub Releases: the newest version of each major at `vN/`. Older demos stay downloadable from their GitHub Releases. The "Deploy demo" workflow can also be run by hand to rebuild it.

## Development

Use the latest Node 22 release selected by `.nvmrc`, then install with `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint and Prettier over the whole workspace (`npm run lint:fix` fixes what it can) |
| `npm test` | Angular and schematic unit tests with coverage |
| `npm run test:watch` | Watch Angular library and demo unit tests |
| `npm run test:watch:schematics` | Watch `ng add` schematic unit tests |
| `npm run build` | Builds the library and its `ng add` schematic into `dist/angular-billboard` |
| `npm run build:demo` | Builds the demo application |
| `npm run check:readme` | Compiles the TypeScript and HTML samples in `README.md` against the built library (run `npm run build` first) |
| `npm run check:package` | Checks the built library package with publint and Are the Types Wrong, and that it contains the README and license (run `npm run build` first) |
| `npm start` | Serves the demo application |

The library lives in `projects/angular-billboard` and the demo app in `projects/demo`.

## Conventions

- Names and types explain the code; comment only what they can't, usually why.
- Reuse before writing: take what Angular, billboard.js, Node or an established npm package already provides, and write a helper only when none fits. Scripts and tooling add packages as devDependencies; the library takes no new runtime dependencies.
- Name a branch `<issue>-<short-slug>`, e.g. `95-node24-actions`; `gh issue develop <issue> --name <branch>` creates it linked to the issue.
- Start every `ts` and `html` code block in `README.md` with a file path of the matching extension, like `` ```ts src/app/chart.component.ts ``, and make every `html` block the `templateUrl` of a `ts` block. `npm run check:readme` writes the blocks to those paths and compiles them, templates included.
- Write scripts in TypeScript, laid out as below and run with `npx tsx scripts/<name>`. CI fails on any `.js`, `.mjs` or `.cjs` file.
- Keep HTML in `.html` files: component templates in `templateUrl` files, script output in a script's `templates/` folder with `{{name}}` placeholders. ESLint flags HTML in strings outside tests.
- In tests, put shared values (versions, names, paths, inputs) in constants and build expectations from them. Constants, helpers and test components go at the spec file's top level; only `let` variables that hooks assign go inside `describe`, which ESLint checks. Add a helper only when it does real work.

### Scripts and ESLint config

These rules cover `scripts/` and `eslint-config/`; the rest of the repository keeps kebab-case. `npm run lint` enforces those marked *(lint)*; review checks the rest.

- A script with no helpers is one file, `scripts/<name>.ts`. Otherwise it is a folder, `scripts/<name>/`, with:
    - `<name>.ts`, an entry point that calls `main` and sets the exit code;
    - `index.ts`, holding only `export * from './<name>';`, so `tsx scripts/<name>` runs either form;
    - `CONSTANTS.ts`, `utils/` for functions (`main` included), `models/` for types, and any `templates/`.
- Code shared by scripts goes in `scripts/CONSTANTS.ts`, `scripts/utils/` and `scripts/models/`.
- `eslint-config/` follows the same layout. Its `CONSTANTS.ts` holds every custom `no-restricted-syntax` and `no-restricted-imports` entry.
- Folders are camelCase; file names are letters and digits *(lint)*.
- Every file but `index.ts`, `CONSTANTS.ts` and entry points exports one symbol *(lint)*, named exactly like its file: `ReleasePlan.ts`, `parseVersion.ts`.
- Exported UPPER_SNAKE_CASE constants live only in `CONSTANTS.ts` *(lint)*; a constant one file uses stays unexported there.
- An `index.ts` holds only `export * from './<file>';` lines *(lint)*. Code outside a folder imports its `index.ts`; code inside imports siblings directly, so barrels never form cycles.
- Never import a script folder: it runs the script *(lint for the script's own folder)*.
- There are no unit tests here; CI lints, type-checks and runs the `check*` scripts.

## Code of conduct

Be kind and constructive. This project follows the [Contributor Covenant 2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Report unacceptable behaviour privately to the maintainer through GitHub.
