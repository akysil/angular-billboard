import { spawnSync } from 'node:child_process';
import { posix } from 'node:path';

import { parseVersion } from '../../utils';
import type { LibraryPackage, ReleasePlan } from '../models';

import { angularMajor } from './angularMajor';
import { distTag } from './distTag';
import { git } from './git';
import { isAncestor } from './isAncestor';
import { tagExists } from './tagExists';

const GIT_LIBRARY_DIR = posix.join('projects', 'angular-billboard');
const GIT_PACKAGE_FILE = posix.join(GIT_LIBRARY_DIR, 'package.json');

/**
 * Plans the manual publish of a version that is already tagged, for example one tagged before the workflow published to npm.
 * The tag must be on the branch and belong to the line the branch holds, so that an older line never takes over `latest`.
 *
 * @param root - The workspace root, a full git checkout of the branch with its tags.
 * @param branch - The branch the manual run is on, `main` or `vN.x`.
 * @param tag - The existing git tag to publish, `vN.x.y`.
 * @returns The plan.
 */
export function planTag(root: string, branch: string, tag: string): ReleasePlan {
    const angular = angularMajor(root);
    const npmTag = distTag(branch, angular);

    if (!tagExists(root, tag)) {
        throw new Error(`Tag ${tag} does not exist.`);
    }

    if (!isAncestor(root, tag)) {
        throw new Error(`Tag ${tag} is not on branch ${branch}.`);
    }

    const { version } = JSON.parse(git(root, 'show', `${tag}:${GIT_PACKAGE_FILE}`)) as LibraryPackage;
    const [major] = parseVersion(version);

    if (tag !== `v${version}`) {
        throw new Error(`Tag ${tag} holds version ${version}.`);
    }

    if (major !== angular) {
        throw new Error(`Version ${version} does not belong to the Angular ${angular} line on branch ${branch}.`);
    }

    // The run builds its own commit, so that the provenance names the commit that built the package: the library must not have changed since the tag.
    if (spawnSync('git', ['diff', '--quiet', tag, 'HEAD', '--', GIT_LIBRARY_DIR], { cwd: root }).status !== 0) {
        throw new Error(`The library changed on branch ${branch} since ${tag}.`);
    }

    return { distTag: npmTag, mode: 'publish', tag, version };
}
