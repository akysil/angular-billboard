import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { major as majorOf } from 'semver';

import { CONSTANTS } from './CONSTANTS';
import { getAngularMajor, readLibrary } from './helpers';

const { LIBRARY_DIR } = CONSTANTS;
const PACKAGE_FILE = join(LIBRARY_DIR, 'package.json');
const CHANGELOG_FILE = join(LIBRARY_DIR, 'CHANGELOG.md');

/**
 * Keeps the library major version equal to the Angular major version after `changeset version`.
 * A version below the Angular major, such as the first release of a line, becomes `N.0.0`, and its changelog heading follows.
 */
export function alignVersion({ root }: { root: string }): string {
    const library = readLibrary({ root });
    const { version } = library;
    const major = majorOf(version);
    const angular = getAngularMajor({ root });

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
