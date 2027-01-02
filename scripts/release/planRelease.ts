import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { getAngularMajor, getDistTag, getStableVersionMajor, hasTag, readLibrary } from './helpers';
import { ReleasePlan } from './models';

const CHANGESET_DIR = '.changeset';
const CHANGESET_README = 'README.md';

export function planRelease({ branch, root }: { branch: string; root: string }): ReleasePlan {
    const angular = getAngularMajor({ root });
    const npmTag = getDistTag({ angular, branch });
    const changesets = readdirSync(join(root, CHANGESET_DIR)).filter((file) => file.endsWith('.md') && file !== CHANGESET_README);

    if (changesets.length > 0) {
        return { mode: 'version' };
    }

    const { version } = readLibrary({ root });

    const major = getStableVersionMajor({ version });
    const tag = `v${version}`;

    if (major !== angular) {
        return { mode: 'none', reason: `Version ${version} does not belong to the Angular ${angular} line yet.` };
    }

    if (hasTag({ root, tag })) {
        return { mode: 'none', reason: `Version ${version} is already tagged ${tag}.` };
    }

    return { distTag: npmTag, mode: 'release', tag, version };
}
