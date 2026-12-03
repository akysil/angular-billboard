import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createWorkspace, runGit, writeLibrary } from '../testing';

import { planRelease } from './planRelease';

const ANGULAR_MAJOR = 17;
const LEGACY = '0.1.6';
const MINOR = `${ANGULAR_MAJOR}.1.0`;
const TAG = `v${MINOR}`;
const MAIN = 'main';
const LATEST = 'latest';
const LINE_BRANCH = `v${ANGULAR_MAJOR}.x`;
const LINE_TAG = `ng${ANGULAR_MAJOR}`;
const OTHER_BRANCH = 'feature';
const CHANGESET = join('.changeset', 'brave-lions-sing.md');

describe('planRelease', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('versions while changesets are pending', () => {
        writeLibrary(root, MINOR);
        writeFileSync(join(root, CHANGESET), '');

        expect(planRelease(root, MAIN)).toEqual({ mode: 'version' });
    });

    it('releases an untagged version of the line under the dist-tag of the branch', () => {
        writeLibrary(root, MINOR);

        expect(planRelease(root, MAIN)).toEqual({ distTag: LATEST, mode: 'release', tag: TAG, version: MINOR });
        expect(planRelease(root, LINE_BRANCH)).toEqual({ distTag: LINE_TAG, mode: 'release', tag: TAG, version: MINOR });
    });

    it('rejects a branch outside the line, even while changesets are pending', () => {
        writeLibrary(root, MINOR);
        writeFileSync(join(root, CHANGESET), '');

        expect(() => planRelease(root, OTHER_BRANCH)).toThrow(`got "${OTHER_BRANCH}"`);
    });

    it('does nothing when the version is already tagged', () => {
        writeLibrary(root, MINOR);
        runGit(root, 'tag', TAG);

        expect(planRelease(root, MAIN)).toEqual({ mode: 'none', reason: `Version ${MINOR} is already tagged ${TAG}.` });
    });

    it('does nothing for a version outside the line', () => {
        writeLibrary(root, LEGACY);

        expect(planRelease(root, MAIN)).toEqual({ mode: 'none', reason: `Version ${LEGACY} does not belong to the Angular ${ANGULAR_MAJOR} line yet.` });
    });

    it('fails when git cannot check the tag', () => {
        writeLibrary(root, MINOR);
        rmSync(join(root, '.git'), { force: true, recursive: true });

        expect(() => planRelease(root, MAIN)).toThrow(`Could not check git tag ${TAG}: `);
    });
});
