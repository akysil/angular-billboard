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

Use the latest Node 26 release selected by `.nvmrc`, then install with `npm ci`.

| Command                         | What it does                                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                  | ESLint and Prettier over the whole workspace (`npm run lint:fix` fixes what it can)                                                            |
| `npm test`                      | Angular and schematic unit tests with coverage                                                                                                 |
| `npm run test:watch`            | Watch Angular library and demo unit tests, without coverage                                                                                    |
| `npm run test:watch:schematics` | Watch `ng add` schematic unit tests, without coverage                                                                                          |
| `npm run build`                 | Builds the library and its `ng add` schematic into `dist/angular-billboard`                                                                    |
| `npm run build:demo`            | Builds the demo application                                                                                                                    |
| `npm run check:readme`          | Compiles the TypeScript and HTML samples in `README.md` against the built library (run `npm run build` first)                                  |
| `npm run check:package`         | Checks the built library package with publint and Are the Types Wrong, and that it contains the README and license (run `npm run build` first) |
| `npm start`                     | Serves the demo application                                                                                                                    |

The library lives in `projects/angular-billboard` and the demo app in `projects/demo`.

## Conventions

Follow the [axym](https://github.com/akysil/axym) standard at the version locked in `package-lock.json`: [conventions](node_modules/axym/docs/conventions.md), [testing](node_modules/axym/docs/testing.md) and [contributing](node_modules/axym/docs/contributing.md). The links open after `npm ci`; [AGENTS.md](AGENTS.md) explains how to find the same version online. Only this project's additions are listed here.

- Angular files keep the kebab-case names the Angular CLI generates, e.g. `angular-billboard.component.ts`, instead of axym's [export-matching names](node_modules/axym/docs/conventions.md#files-and-names). This applies to `projects/`, `examples/` and `e2e/`.
- The library takes no new runtime dependencies; scripts and tooling add packages as devDependencies.
- Start every `ts` and `html` code block in `README.md` with a file path of the matching extension, like ` ```ts src/app/chart.component.ts `, and make every `html` block the `templateUrl` of a `ts` block. `npm run check:readme` writes the blocks to those paths and compiles them, templates included.
- Write scripts in TypeScript and run them with `npx tsx scripts/<name>`. CI fails on any `.js`, `.mjs` or `.cjs` file.
- A script's entry file calls `main` and sets the exit code. Never import a script folder: it runs the script.
- Keep HTML in `.html` files: component templates in `templateUrl` files, script output in a script's `templates/` folder with `{{name}}` placeholders. ESLint flags HTML in strings outside tests.
- `scripts/` and `eslint-config/` have no unit tests; CI lints, type-checks and runs the `check*` scripts.

## Code of conduct

Be kind and constructive. This project follows the [Contributor Covenant 2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Report unacceptable behaviour privately to the maintainer through GitHub.
