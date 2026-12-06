import { spawnSync } from 'node:child_process';
import { posix } from 'node:path';

import { major as majorOf, prerelease, valid } from 'semver';

import type { LibraryPackage, ReleasePlan } from '../models';

import { angularMajor } from './angularMajor';
import { distTag } from './distTag';
import { git } from './git';
import { isAncestor } from './isAncestor';
import { tagExists } from './tagExists';

const GIT_LIBRARY_DIR = posix.join('projects', 'angular-billboard');
const GIT_PACKAGE_FILE = posix.join(GIT_LIBRARY_DIR, 'package.json');

/** For a version tagged before the workflow published it. The tag must belong to the branch's line, so an older line never takes `latest`. */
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

    if (valid(version) !== version || prerelease(version)) {
        throw new Error(`Version ${version} is not a stable version like 20.0.1; releases publish only those.`);
    }

    const major = majorOf(version);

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
