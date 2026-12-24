import type { ReleasePlan } from './models';

/** `key=value` lines for `$GITHUB_OUTPUT`. */
export function formatPlan({ plan: { mode, ...fields } }: { plan: ReleasePlan }): string {
    return [`mode=${mode}`, ...Object.entries(fields).map(([key, value]) => `${key}=${value}`)].join('\n');
}
