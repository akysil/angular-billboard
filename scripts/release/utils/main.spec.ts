import { rmSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { commitLibrary, createWorkspace, runGit, writeLibrary } from '../testing';

import { main } from './main';

const ANGULAR_MAJOR = 17;
const MINOR = `${ANGULAR_MAJOR}.1.0`;
const TAG = `v${MINOR}`;
const MAIN = 'main';
const NO_VERSION = 'none';
const RELEASE_OUTPUT = `mode=release\ndistTag=latest\ntag=${TAG}\nversion=${MINOR}`;
const PUBLISH_OUTPUT = `mode=publish\ndistTag=latest\ntag=${TAG}\nversion=${MINOR}`;

describe('main', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('aligns the version', () => {
        writeLibrary(root, MINOR);

        expect(main(['align'], root)).toBe(`Version ${MINOR} matches Angular ${ANGULAR_MAJOR}.`);
    });

    it('prints the plan for a branch', () => {
        writeLibrary(root, MINOR);

        expect(main(['plan', MAIN], root)).toBe(RELEASE_OUTPUT);
    });

    it('prints the plan for an existing tag', () => {
        commitLibrary(root, MINOR);
        runGit(root, 'tag', TAG);

        expect(main(['plan-tag', MAIN, TAG], root)).toBe(PUBLISH_OUTPUT);
    });

    it('checks a dist-tag', () => {
        expect(main(['check-dist-tag', MINOR, NO_VERSION], root)).toBe(`Version ${MINOR} can take the dist-tag from ${NO_VERSION}.`);
    });

    it('uses the current folder by default', () => {
        expect(main(['plan', MAIN])).toMatch(/^mode=/);
    });

    it('rejects missing arguments', () => {
        expect(() => main(['plan'], root)).toThrow('Expected plan BRANCH.');
        expect(() => main(['plan-tag', MAIN], root)).toThrow('Expected plan-tag BRANCH TAG.');
    });

    it('rejects a missing or unknown command', () => {
        expect(() => main([], root)).toThrow('Expected a command, align, check-dist-tag, plan, plan-tag, got "".');
        expect(() => main(['publish'], root)).toThrow('Expected a command, align, check-dist-tag, plan, plan-tag, got "publish".');
    });

    it('rejects extra arguments', () => {
        expect(() => main(['plan', MAIN, '--force'], root)).toThrow('Unexpected arguments: --force.');
        expect(() => main(['align', MAIN], root)).toThrow(`Unexpected arguments: ${MAIN}.`);
    });
});
