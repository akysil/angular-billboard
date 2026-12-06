import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { major as majorOf, prerelease, valid } from 'semver';

import type { ReleasePlan } from '../models';

import { angularMajor } from './angularMajor';
import { distTag } from './distTag';
import { readLibrary } from './readLibrary';
import { tagExists } from './tagExists';

const CHANGESET_DIR = '.changeset';
const CHANGESET_README = 'README.md';

export function planRelease(root: string, branch: string): ReleasePlan {
    const angular = angularMajor(root);
    const npmTag = distTag(branch, angular);
    const changesets = readdirSync(join(root, CHANGESET_DIR)).filter((file) => file.endsWith('.md') && file !== CHANGESET_README);

    if (changesets.length > 0) {
        return { mode: 'version' };
    }

    const { version } = readLibrary(root);

    if (valid(version) !== version || prerelease(version)) {
        throw new Error(`Version ${version} is not a stable version like 20.0.1; releases publish only those.`);
    }

    const major = majorOf(version);
    const tag = `v${version}`;

    if (major !== angular) {
        return { mode: 'none', reason: `Version ${version} does not belong to the Angular ${angular} line yet.` };
    }

    if (tagExists(root, tag)) {
        return { mode: 'none', reason: `Version ${version} is already tagged ${tag}.` };
    }

    return { distTag: npmTag, mode: 'release', tag, version };
}
