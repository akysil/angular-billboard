# Agent instructions

## Conventions

Follow the [installed standard](node_modules/axym/docs/) for conventions, testing and contributing.
If unavailable, read `packages["node_modules/axym"].version` from `package-lock.json` as VERSION.
Use `https://github.com/akysil/axym/tree/v<VERSION>/docs` with that value.
If the version or its docs are unavailable, report the problem. Never substitute a moving branch.
[CONTRIBUTING.md](CONTRIBUTING.md#conventions) holds this project's additions.

## Code Review Rules

- Evaluate the solution against the agreed requirement. Flag unnecessary changes, misplaced responsibilities, and materially simpler alternatives, including in tests and documentation.
- Preserve the thin-wrapper architecture: billboard.js options in, billboard.js chart instance out. Avoid duplicating upstream APIs or introducing abstractions without a demonstrated need.
- Flag unintended changes to the documented public API, behavior, packaging, or supported Angular/billboard.js versions. Assess compatibility against the target release line, not the latest upstream releases.
- For chart integration changes, check initialization, recreation, destruction, host binding, zone behavior, SSR, and tree shaking.
- Require meaningful regression coverage for behavior changes. Flag redundant tests and tests that merely mirror implementation.
- Report actionable defects with the triggering conditions and concrete impact. Distinguish observed failures from behavior inferred from the code.
- Request changes when the evidence supports a material defect in a supported scenario or a material failure to meet the agreed requirements. Mark lower-impact findings as non-blocking.
