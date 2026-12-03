import { alignVersion } from './alignVersion';
import { checkDistTag } from './checkDistTag';
import { formatPlan } from './formatPlan';
import { planRelease } from './planRelease';
import { planTag } from './planTag';

const USAGE: Record<string, string> = {
    align: 'align',
    'check-dist-tag': 'check-dist-tag VERSION CURRENT',
    plan: 'plan BRANCH',
    'plan-tag': 'plan-tag BRANCH TAG',
};

/**
 * Command line entry: `tsx scripts/release align` after `changeset version`, `tsx scripts/release plan <branch>` in the release workflow,
 * `tsx scripts/release plan-tag <branch> <tag>` in its manual run, or `tsx scripts/release check-dist-tag <version> <current>` before publishing.
 *
 * @param args - The command line arguments, without the node and script paths.
 * @param root - The workspace root.
 * @returns What to print.
 */
export function main(args: string[], root: string = process.cwd()): string {
    const [command = '', ...rest] = args;
    const usage = USAGE[command];

    if (usage === undefined) {
        throw new Error(`Expected a command, ${Object.keys(USAGE).join(', ')}, got "${command}".`);
    }

    const expected = usage.split(' ').length - 1;

    if (rest.length > expected) {
        throw new Error(`Unexpected arguments: ${rest.slice(expected).join(' ')}.`);
    }

    if (rest.length < expected) {
        throw new Error(`Expected ${usage}.`);
    }

    const [first = '', second = ''] = rest;

    switch (command) {
        case 'align':
            return alignVersion(root);
        case 'check-dist-tag':
            return checkDistTag(first, second);
        case 'plan':
            return formatPlan(planRelease(root, first));
        default:
            return formatPlan(planTag(root, first, second));
    }
}
