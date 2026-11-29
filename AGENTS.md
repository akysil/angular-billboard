# Review guidelines

Review eligible PRs as a project architect, not just a code linter.

- Skip drafts, Dependabot, Renovate, automated release/versioning PRs, dependency-only updates, mechanical lockfile refreshes, and routine housekeeping. Review substantive engineering changes regardless of author or AI assistance.
- Establish the intended requirement from the PR and linked issue. Read the relevant base-branch code, README.md, CONTRIBUTING.md, and prior review discussions.

## Review criteria

- **Architecture:** Keep angular-billboard a thin Angular wrapper: native billboard.js options in, native chart instance out. Challenge unnecessary abstractions and identify materially simpler alternatives.
- **Scope:** Every code, test, documentation, configuration, and dependency change must serve the requirement. Check responsibility boundaries and file placement; flag unrelated changes and unnecessary complexity.
- **Correctness:** Trace affected execution paths, callers, edge cases, failure handling, resource ownership, and security risks.
- **Integration:** Check chart initialization, recreation, destruction, host binding, Angular zone/change detection, SSR, multiple instances, and tree shaking where affected.
- **Compatibility:** Preserve the public API and documented behavior unless explicitly required otherwise. Check supported Angular/billboard.js versions, types, peer dependencies, schematics, package contents, and release conventions.
- **Verification:** Assess regression coverage, test necessity, and documentation accuracy. Consult CONTRIBUTING.md and package.json for applicable checks. Distinguish observed CI results, executed checks, and static analysis; disclose material verification gaps.

## Findings

- Report actionable, evidence-backed issues introduced or exposed by the PR. Cite the affected lines, severity, concrete impact, and a practical correction. Avoid speculative findings and style preferences enforced by tooling.
- Reassess prior findings; do not duplicate unresolved comments or reopen accepted trade-offs without new evidence.
- Where supported, summarize the verdict: **Recommend approval**, **Changes needed**, or **Incomplete review**, with material blockers and verification limitations.
