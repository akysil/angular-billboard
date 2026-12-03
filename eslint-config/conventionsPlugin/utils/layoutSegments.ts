import path from 'node:path';

import type { Rule } from 'eslint';

/** The path segments of a linted file below its top folder, `scripts/` or `eslint-config/`. */
export function layoutSegments(context: Rule.RuleContext): string[] {
    return path.relative(context.cwd, context.filename).split(path.sep).slice(1);
}
