import { spawnSync } from 'node:child_process';
import { posix } from 'node:path';

import { angularMajor, distTag, git, isAncestor, stableVersionMajor, tagExists } from './helpers';
import type { LibraryPackage, ReleasePlan } from './models';

const GIT_LIBRARY_DIR = posix.join('projects', 'angular-billboard');
const GIT_PACKAGE_FILE = posix.join(GIT_LIBRARY_DIR, 'package.json');

/** For a version tagged before the workflow published it. The tag must belong to the branch's line, so an older line never takes `latest`. */
export function planTag({ branch, root, tag }: { branch: string; root: string; tag: string }): ReleasePlan {
    const angular = angularMajor({ root });
    const npmTag = distTag({ angular, branch });

    if (!tagExists({ root, tag })) {
        throw new Error(`Tag ${tag} does not exist.`);
    }

    if (!isAncestor({ root, tag })) {
        throw new Error(`Tag ${tag} is not on branch ${branch}.`);
    }

    const { version } = JSON.parse(git({ args: ['show', `${tag}:${GIT_PACKAGE_FILE}`], root })) as LibraryPackage;

    const major = stableVersionMajor({ version });

    if (tag !== `v${version}`) {
        throw new Error(`Tag ${tag} holds version ${version}.`);
    }

    if (major !== angular) {
        throw new Error(`Version ${version} does not belong to the Angular ${angular} line on branch ${branch}.`);
    }

    // Provenance names the commit this run builds, so the library must be unchanged since the tag.
    if (spawnSync('git', ['diff', '--quiet', tag, 'HEAD', '--', GIT_LIBRARY_DIR], { cwd: root }).status !== 0) {
        throw new Error(`The library changed on branch ${branch} since ${tag}.`);
    }

    return { distTag: npmTag, mode: 'publish', tag, version };
}
