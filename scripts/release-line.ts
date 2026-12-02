import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { parseVersion } from './demo-site';

/**
 * What the release workflow does for the current commit, see {@link planRelease}.
 */
export type ReleasePlan =
    | {
          /** Changesets are pending: open or update the version pull request. */
          mode: 'version';
      }
    | {
          /** Nothing to do. */
          mode: 'none';
          /** Why nothing is released. */
          reason: string;
      }
    | {
          /** The npm dist-tag to publish under, see {@link distTag}. */
          distTag: string;
          /** Publish to npm, then tag the current commit and create a GitHub Release. */
          mode: 'release';
          /** The git tag to create, `vN.x.y`. */
          tag: string;
          /** The library version to release, `N.x.y`. */
          version: string;
      };

interface LibraryPackage {
    peerDependencies: Record<string, string>;
    version: string;
}

const LIBRARY_DIR = join('projects', 'angular-billboard');
const PACKAGE_FILE = join(LIBRARY_DIR, 'package.json');
const CHANGELOG_FILE = join(LIBRARY_DIR, 'CHANGELOG.md');
const CHANGESET_DIR = '.changeset';
const CHANGESET_README = 'README.md';
const ANGULAR_PEER_PATTERN = /^\^(\d+)\.\d+\.\d+$/;
const MAIN_BRANCH = 'main';
const LATEST_TAG = 'latest';
const LINE_BRANCH_PATTERN = /^v(\d+)\.x$/;

/**
 * Reads the Angular major version of the release line from the library's `@angular/core` peer dependency.
 *
 * @param root - The workspace root.
 * @returns The Angular major version, for example 17 for `^17.3.0`.
 */
export function angularMajor(root: string): number {
    const range = readLibrary(root).peerDependencies['@angular/core'];
    const match = range ? ANGULAR_PEER_PATTERN.exec(range) : null;

    if (!match) {
        throw new Error(`Expected an @angular/core peer dependency like ^17.3.0, got "${range}".`);
    }

    return Number(match[1]);
}

/**
 * Keeps the library major version equal to the Angular major version after `changeset version`.
 * A version below the Angular major, such as the first release of a line, becomes `N.0.0`, and its changelog heading follows.
 *
 * @param root - The workspace root.
 * @returns A summary of what changed.
 */
export function alignVersion(root: string): string {
    const library = readLibrary(root);
    const { version } = library;
    const [major] = parseVersion(version);
    const angular = angularMajor(root);

    if (major > angular) {
        throw new Error(`Version ${version} is ahead of Angular ${angular}: the major version follows Angular, so use a minor or patch changeset instead.`);
    }

    if (major === angular) {
        return `Version ${version} matches Angular ${angular}.`;
    }

    const aligned = `${angular}.0.0`;
    const changelogPath = join(root, CHANGELOG_FILE);
    const changelog = readFileSync(changelogPath, 'utf8');
    const heading = `\n## ${version}\n`;

    if (!changelog.includes(heading)) {
        throw new Error(`${CHANGELOG_FILE} has no "## ${version}" heading.`);
    }

    writeFileSync(join(root, PACKAGE_FILE), `${JSON.stringify({ ...library, version: aligned }, null, 4)}\n`);
    writeFileSync(changelogPath, changelog.replace(heading, `\n## ${aligned}\n`));

    return `Version ${version} aligned to ${aligned} for Angular ${angular}.`;
}

/**
 * Picks the npm dist-tag for releases from a branch: `latest` on `main`, which holds the newest line,
 * and `ngN` on the `vN.x` maintenance branch of an older line, so that it never takes over `latest`.
 *
 * @param branch - The branch the release workflow runs on.
 * @param angular - The Angular major version of the line on that branch.
 * @returns The dist-tag.
 */
export function distTag(branch: string, angular: number): string {
    if (branch === MAIN_BRANCH) {
        return LATEST_TAG;
    }

    const match = LINE_BRANCH_PATTERN.exec(branch);

    if (!match || Number(match[1]) !== angular) {
        throw new Error(`Expected branch ${MAIN_BRANCH} or v${angular}.x for the Angular ${angular} line, got "${branch}".`);
    }

    return `ng${angular}`;
}

/**
 * Decides what the release workflow does: open the version pull request while changesets are pending,
 * otherwise release the library version unless it is already tagged or does not belong to this line.
 *
 * @param root - The workspace root, a git checkout with its tags.
 * @param branch - The branch the release workflow runs on, `main` or `vN.x`.
 * @returns The plan.
 */
export function planRelease(root: string, branch: string): ReleasePlan {
    const angular = angularMajor(root);
    const npmTag = distTag(branch, angular);
    const changesets = readdirSync(join(root, CHANGESET_DIR)).filter((file) => file.endsWith('.md') && file !== CHANGESET_README);

    if (changesets.length > 0) {
        return { mode: 'version' };
    }

    const { version } = readLibrary(root);
    const [major] = parseVersion(version);
    const tag = `v${version}`;

    if (major !== angular) {
        return { mode: 'none', reason: `Version ${version} does not belong to the Angular ${angular} line yet.` };
    }

    if (tagExists(root, tag)) {
        return { mode: 'none', reason: `Version ${version} is already tagged ${tag}.` };
    }

    return { distTag: npmTag, mode: 'release', tag, version };
}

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

/**
 * Command line entry: `tsx scripts/release.ts align` after `changeset version`, or `tsx scripts/release.ts plan <branch>` in the release workflow.
 *
 * @param args - The command line arguments, without the node and script paths.
 * @param root - The workspace root.
 * @returns What to print.
 */
export function main(args: string[], root: string = process.cwd()): string {
    const [command, ...rest] = args;
    const expected = command === 'plan' ? 1 : 0;

    if (rest.length > expected) {
        throw new Error(`Unexpected arguments: ${rest.slice(expected).join(' ')}.`);
    }

    switch (command) {
        case 'align':
            return alignVersion(root);
        case 'plan': {
            const [branch] = rest;

            if (!branch) {
                throw new Error('Expected the branch to plan for, for example plan main.');
            }

            return formatPlan(planRelease(root, branch));
        }
        default:
            throw new Error(`Expected a command, align or plan, got "${command ?? ''}".`);
    }
}

function readLibrary(root: string): LibraryPackage {
    return JSON.parse(readFileSync(join(root, PACKAGE_FILE), 'utf8')) as LibraryPackage;
}

function tagExists(root: string, tag: string): boolean {
    const result = spawnSync('git', ['rev-parse', '--quiet', '--verify', `refs/tags/${tag}`], { cwd: root, encoding: 'utf8' });

    if (result.status !== 0 && result.status !== 1) {
        throw new Error(`Could not check git tag ${tag}: ${result.stderr.trim()}`);
    }

    return result.status === 0;
}
