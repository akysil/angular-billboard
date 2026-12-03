import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createRelease, defaultPackages } from '../testing';

import { readRelease } from './readRelease';

const ANGULAR = '17.3.12';
const BILLBOARD = '4.1.5';
const FIRST = '17.0.0';
const INVALID_VERSION = 'latest';
const ANGULAR_PACKAGE = 'node_modules/@angular/core';
const BILLBOARD_PACKAGE = 'node_modules/billboard.js';

describe('readRelease', () => {
    let releases: string;

    beforeEach(() => {
        releases = mkdtempSync(join(tmpdir(), 'deploy-demo-'));
    });

    afterEach(() => {
        rmSync(releases, { force: true, recursive: true });
    });

    it('reads the Angular and billboard.js versions from the lockfile', () => {
        const dir = createRelease(releases, FIRST);

        expect(readRelease(dir, FIRST)).toEqual({ angular: ANGULAR, billboard: BILLBOARD, demo: join(dir, 'demo'), version: FIRST });
    });

    it.each([ANGULAR_PACKAGE, BILLBOARD_PACKAGE])('rejects a lockfile without %s', (name) => {
        const packages = defaultPackages(FIRST);

        delete packages[name];

        const dir = createRelease(releases, FIRST, packages);
        const label = name.replace('node_modules/', '');

        expect(() => readRelease(dir, FIRST)).toThrow(`The lockfile of ${FIRST} has no version of ${label}.`);
    });

    it('rejects a lockfile without packages', () => {
        const dir = createRelease(releases, FIRST);

        writeFileSync(join(dir, 'package-lock.json'), '{}');

        expect(() => readRelease(dir, FIRST)).toThrow(`The lockfile of ${FIRST} has no version of @angular/core.`);
    });

    it('rejects a folder that is not named after a version', () => {
        expect(() => readRelease(createRelease(releases, FIRST), INVALID_VERSION)).toThrow(`Expected a version like 17.0.0, got "${INVALID_VERSION}".`);
    });
});
