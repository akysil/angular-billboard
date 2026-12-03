import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { parseVersion } from '../../utils';
import type { ReleasePlan } from '../models';

import { angularMajor } from './angularMajor';
import { distTag } from './distTag';
import { readLibrary } from './readLibrary';
import { tagExists } from './tagExists';

const CHANGESET_DIR = '.changeset';
const CHANGESET_README = 'README.md';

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
