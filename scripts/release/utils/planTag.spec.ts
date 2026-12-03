import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { commitLibrary, createWorkspace, PEERS, runGit, writeLibrary } from '../testing';

import { LIBRARY_DIR } from './LIBRARY_DIR';
import { planTag } from './planTag';

const ANGULAR_MAJOR = 17;
const LEGACY = '0.1.6';
const MINOR = `${ANGULAR_MAJOR}.1.0`;
const AHEAD = `${ANGULAR_MAJOR + 1}.0.0`;
const TAG = `v${MINOR}`;
const OTHER_TAG = `v${ANGULAR_MAJOR}.2.0`;
const MAIN = 'main';
const LATEST = 'latest';
const LINE_BRANCH = `v${ANGULAR_MAJOR}.x`;
const LINE_TAG = `ng${ANGULAR_MAJOR}`;
const OTHER_BRANCH = 'feature';
const LIBRARY_SOURCE = 'index.ts';
const NEXT_PEERS = { ...PEERS, '@angular/core': `^${ANGULAR_MAJOR + 1}.0.0` };

describe('planTag', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('publishes an existing tag of the line under the dist-tag of the branch', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);

        expect(planTag(root, MAIN, TAG)).toEqual({ distTag: LATEST, mode: 'publish', tag: TAG, version: MINOR });
        expect(planTag(root, LINE_BRANCH, TAG)).toEqual({ distTag: LINE_TAG, mode: 'publish', tag: TAG, version: MINOR });
    });

    it('rejects a branch outside the line', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);

        expect(() => planTag(root, OTHER_BRANCH, TAG)).toThrow(`got "${OTHER_BRANCH}"`);
    });

    it('rejects a tag that does not exist', () => {
        commitLibrary(root, MINOR);

        expect(() => planTag(root, MAIN, TAG)).toThrow(`Tag ${TAG} does not exist.`);
    });

    it('rejects a tag that is not on the branch', () => {
        commitLibrary(root, LEGACY);
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);
        runGit(root, 'reset', '--quiet', '--hard', 'HEAD~1');
        writeLibrary(root, MINOR);

        expect(() => planTag(root, MAIN, TAG)).toThrow(`Tag ${TAG} is not on branch ${MAIN}.`);
    });

    it('rejects a tag that holds another version', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', OTHER_TAG);

        expect(() => planTag(root, MAIN, OTHER_TAG)).toThrow(`Tag ${OTHER_TAG} holds version ${MINOR}.`);
    });

    it('rejects a tag of an older line', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);
        commitLibrary(root, AHEAD, NEXT_PEERS);

        expect(() => planTag(root, MAIN, TAG)).toThrow(`Version ${MINOR} does not belong to the Angular ${ANGULAR_MAJOR + 1} line on branch ${MAIN}.`);
    });

    it('rejects a tag when the library changed on the branch since', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);
        writeFileSync(join(root, LIBRARY_DIR, LIBRARY_SOURCE), '');
        runGit(root, 'add', '--all');
        runGit(root, 'commit', '--quiet', '--message', LIBRARY_SOURCE);

        expect(() => planTag(root, MAIN, TAG)).toThrow(`The library changed on branch ${MAIN} since ${TAG}.`);
    });

    it('fails when the tag has no library package.json', () => {
        runGit(root, 'tag', TAG);
        writeLibrary(root, MINOR);

        expect(() => planTag(root, MAIN, TAG)).toThrow(`git show ${TAG}:projects/angular-billboard/package.json failed: `);
    });
});
