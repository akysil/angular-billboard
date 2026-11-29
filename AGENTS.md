# Code Review Rules

- Evaluate the solution against the agreed requirement. Flag unnecessary changes, misplaced responsibilities, and materially simpler alternatives, including in tests and documentation.
- Preserve the thin-wrapper architecture: billboard.js options in, billboard.js chart instance out. Avoid duplicating upstream APIs or introducing abstractions without a demonstrated need.
- Flag unintended changes to the documented public API, behavior, packaging, or supported Angular/billboard.js versions. Assess compatibility against the target release line, not the latest upstream releases.
- For chart integration changes, check initialization, recreation, destruction, host binding, zone behavior, SSR, and tree shaking.
- Require meaningful regression coverage for behavior changes. Flag redundant tests and tests that merely mirror implementation.
