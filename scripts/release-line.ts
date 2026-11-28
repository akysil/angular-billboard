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
          /** Tag the current commit and create a GitHub Release. */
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
 * Decides what the release workflow does: open the version pull request while changesets are pending,
 * otherwise release the library version unless it is already tagged or does not belong to this line.
 *
 * @param root - The workspace root, a git checkout with its tags.
 * @returns The plan.
 */
export function planRelease(root: string): ReleasePlan {
    const changesets = readdirSync(join(root, CHANGESET_DIR)).filter((file) => file.endsWith('.md') && file !== CHANGESET_README);

    if (changesets.length > 0) {
        return { mode: 'version' };
    }

    const { version } = readLibrary(root);
    const [major] = parseVersion(version);
    const angular = angularMajor(root);
    const tag = `v${version}`;

    if (major !== angular) {
        return { mode: 'none', reason: `Version ${version} does not belong to the Angular ${angular} line yet.` };
    }

    if (tagExists(root, tag)) {
        return { mode: 'none', reason: `Version ${version} is already tagged ${tag}.` };
    }

    return { mode: 'release', tag, version };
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
 * Command line entry: `tsx scripts/release.ts align` after `changeset version`, or `tsx scripts/release.ts plan` in the release workflow.
 *
 * @param args - The command line arguments, without the node and script paths.
 * @param root - The workspace root.
 * @returns What to print.
 */
export function main(args: string[], root: string = process.cwd()): string {
    const [command, ...rest] = args;

    if (rest.length > 0) {
        throw new Error(`Unexpected arguments: ${rest.join(' ')}.`);
    }

    switch (command) {
        case 'align':
            return alignVersion(root);
        case 'plan':
            return formatPlan(planRelease(root));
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
