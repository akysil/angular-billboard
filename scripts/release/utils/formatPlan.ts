import type { ReleasePlan } from '../models';

/**
 * Formats a plan as `key=value` lines for `$GITHUB_OUTPUT`.
 *
 * @param plan - The plan to format.
 * @returns One line per field, `mode` first.
 */
export function formatPlan(plan: ReleasePlan): string {
    const { mode, ...fields } = plan;

    return [`mode=${mode}`, ...Object.entries(fields).map(([key, value]) => `${key}=${value}`)].join('\n');
}
