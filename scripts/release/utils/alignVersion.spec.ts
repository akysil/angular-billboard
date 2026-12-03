import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createWorkspace, PEERS, writeLibrary } from '../testing';

import { alignVersion } from './alignVersion';
import { LIBRARY_DIR } from './LIBRARY_DIR';

const ANGULAR_MAJOR = 17;
const LEGACY = '0.1.6';
const LEGACY_BUMPED = '0.2.0';
const FIRST = `${ANGULAR_MAJOR}.0.0`;
const MINOR = `${ANGULAR_MAJOR}.1.0`;
const AHEAD = `${ANGULAR_MAJOR + 1}.0.0`;

const PACKAGE_NAME = 'angular-billboard';
const PACKAGE_FILE = join(LIBRARY_DIR, 'package.json');
const CHANGELOG_FILE = join(LIBRARY_DIR, 'CHANGELOG.md');
const CHANGELOG_TITLE = '# Changelog\n\n';
const CHANGES = '### Minor Changes\n\n- Add a feature\n';
const OLDER_ENTRY = `## ${LEGACY}\n\n- Older change\n`;

/** Reads a file of `root`. */
function read(root: string, path: string): string {
    return readFileSync(join(root, path), 'utf8');
}

describe('alignVersion', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('moves a version below the Angular major to N.0.0, in package.json and the changelog', () => {
        writeLibrary(root, LEGACY_BUMPED);
        writeFileSync(join(root, CHANGELOG_FILE), `${CHANGELOG_TITLE}## ${LEGACY_BUMPED}\n\n${CHANGES}\n${OLDER_ENTRY}`);

        expect(alignVersion(root)).toBe(`Version ${LEGACY_BUMPED} aligned to ${FIRST} for Angular ${ANGULAR_MAJOR}.`);
        expect(JSON.parse(read(root, PACKAGE_FILE))).toEqual({ name: PACKAGE_NAME, peerDependencies: PEERS, version: FIRST });
        expect(read(root, PACKAGE_FILE)).toMatch(/^\{\n {4}"name"[^]*\}\n$/);
        expect(read(root, CHANGELOG_FILE)).toBe(`${CHANGELOG_TITLE}## ${FIRST}\n\n${CHANGES}\n${OLDER_ENTRY}`);
    });

    it('keeps a version that matches the Angular major', () => {
        writeLibrary(root, MINOR);

        const before = read(root, PACKAGE_FILE);

        expect(alignVersion(root)).toBe(`Version ${MINOR} matches Angular ${ANGULAR_MAJOR}.`);
        expect(read(root, PACKAGE_FILE)).toBe(before);
    });

    it('rejects a version ahead of the Angular major', () => {
        writeLibrary(root, AHEAD);

        expect(() => alignVersion(root)).toThrow(
            `Version ${AHEAD} is ahead of Angular ${ANGULAR_MAJOR}: the major version follows Angular, so use a minor or patch changeset instead.`,
        );
    });

    it('rejects a changelog without a heading for the version, without changing package.json', () => {
        writeLibrary(root, LEGACY_BUMPED);
        writeFileSync(join(root, CHANGELOG_FILE), `${CHANGELOG_TITLE}${OLDER_ENTRY}`);

        expect(() => alignVersion(root)).toThrow(`${CHANGELOG_FILE} has no "## ${LEGACY_BUMPED}" heading.`);
        expect(JSON.parse(read(root, PACKAGE_FILE))).toMatchObject({ version: LEGACY_BUMPED });
    });
});
