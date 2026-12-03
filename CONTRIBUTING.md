# Contributing

Thanks for helping! angular-billboard is a deliberately thin Angular wrapper around [billboard.js](https://naver.github.io/billboard.js/): billboard.js options go in, the billboard.js chart instance comes out. Please keep changes in that spirit.

## Picking an issue

Start with the oldest [open issue that is not blocked and not assigned](https://github.com/akysil/angular-billboard/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+-is%3Ablocked+sort%3Acreated-asc). An issue shows as blocked until the issues it depends on are closed. Comment on the issue to claim it before you start.

## Workflow

1. Open or pick an issue first, so the change is agreed before you write it.
2. Open a pull request against `main`.
3. Add or update tests. CI must pass before merging.
4. If the change affects the published package, add a changeset with `npx changeset` and commit the generated file in `.changeset/`. Pick `patch` for fixes and `minor` for features, never `major`: the major version always equals the Angular major version of the release line. Docs, demo and tooling changes need no changeset.

## Releases

Releases are made with [Changesets](https://github.com/changesets/changesets). After changesets land on `main` or a `vN.x` branch, a "version packages" pull request collects them, bumps the version and updates `projects/angular-billboard/CHANGELOG.md`. Merging that pull request publishes the version to npm, under `latest` from `main` or `ngN` from a `vN.x` branch, then tags the release `vN.x.y` and creates a GitHub Release with the built demo attached. The demo site is then rebuilt from the demos attached to the GitHub Releases: the newest version of each major at `vN/`. Older demos stay downloadable from their GitHub Releases. The "Deploy demo" workflow can also be run by hand to rebuild it.

## Development

Use Node 22 (`.nvmrc` pins it), then install with `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint and Prettier over the whole workspace (`npm run lint:fix` fixes what it can) |
| `npm test` | Unit tests with Vitest, with coverage |
| `npm run build` | Builds the library and its `ng add` schematic into `dist/angular-billboard` |
| `npm run build:demo` | Builds the demo application |
| `npm run check:readme` | Compiles the TypeScript and HTML samples in `README.md` against the built library (run `npm run build` first) |
| `npm run check:package` | Checks the built library package with publint and Are the Types Wrong, and that it contains the README and license (run `npm run build` first) |
| `npm start` | Serves the demo application |

The library lives in `projects/angular-billboard` and the demo app in `projects/demo`.

## Conventions

- Names and types explain the code; add a comment only for what they can't, usually why.
- Start every `ts` and `html` code block in `README.md` with a file path that has the matching extension, like `` ```ts src/app/chart.component.ts ``, and make every `html` block the `templateUrl` of a `ts` block. `npm run check:readme` writes the blocks to those paths and compiles them, templates included.
- Write scripts in TypeScript, laid out as below and run with `npx tsx scripts/<name>`. CI fails on any `.js`, `.mjs` or `.cjs` file.
- Keep HTML in standalone `.html` files: component templates in `templateUrl` files, and script output in a script's `templates/` folder with `{{name}}` placeholders. ESLint flags HTML tags inside strings in non-test TypeScript files.
- In tests, put shared values (versions, names, paths, inputs) in constants and build expectations from them instead of repeating literals. Constants, helper functions and test components go at the top level of the spec file, outside `describe`. Only `let` variables that hooks such as `beforeEach` assign go inside `describe`. Add a helper only when it does real work, not to format a one-line string. ESLint flags a `const`, function or class declared directly inside a `describe`.

### Scripts and ESLint config

- A script with no helpers is a single file, `scripts/<name>.ts`. A script that needs more files is a folder, `scripts/<name>/`, with:
    - `<name>.ts`, a thin entry point that calls `main` and sets the exit code;
    - `index.ts`, which holds only `export * from './<name>';`, so that `tsx scripts/<name>` runs the script in either form;
    - `CONSTANTS.ts` for its exported constants, `utils/` for its functions, `main` included, `models/` for its interfaces and types, and any `templates/` it reads.
- Code used by more than one script goes in `scripts/CONSTANTS.ts`, `scripts/utils/` and `scripts/models/` instead.
- Each file outside `index.ts`, `CONSTANTS.ts` and entry points exports one symbol and is named exactly after it, case included. Types, interfaces and classes are PascalCase (`ReleasePlan` in `ReleasePlan.ts`), and functions are camelCase (`parseVersion` in `parseVersion.ts`). Exported UPPER_SNAKE_CASE constants all go in the folder's `CONSTANTS.ts` (`LIBRARY_DIR` in `scripts/release/CONSTANTS.ts`); a constant used by one file stays unexported in it. Folders are camelCase.
- Each `utils/` and `models/` folder has an `index.ts` that holds only `export * from './<file>';` lines. Code outside a folder imports from its `index.ts`; code inside it imports sibling files directly, so that the barrels never create import cycles.
- `eslint-config/` follows the same layout: each config in its own file named after it, and its exported constants in `CONSTANTS.ts`. That file is also the registry of every custom `no-restricted-syntax` and `no-restricted-imports` entry, including ones a single config uses. The rest of the repository keeps kebab-case.
- No code imports a script folder: importing it runs the script.
- ESLint enforces, with stock rules: camelCase folder names; file names of letters and digits only; one export per file; exported UPPER_SNAKE_CASE constants only in `CONSTANTS.ts`; `index.ts` files that hold only `export * from './<file>';` lines; and no import of a script's own folder through `..`.
- Review checks the rest: a file named exactly after its export, case included; a script folder's `index.ts` re-exporting `./<name>`; no import of another script's folder; and sibling imports inside a folder.
- `scripts/` and `eslint-config/` have no unit tests; CI lints and type-checks them, and runs the `check*` scripts.

## Reporting bugs

Use the bug report form and include a reproduction if you can. Questions about chart options belong to billboard.js.

## Code of conduct

Be kind and constructive. This project follows the [Contributor Covenant 2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Report unacceptable behaviour privately to the maintainer through GitHub.
