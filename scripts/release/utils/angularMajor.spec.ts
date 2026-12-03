import { rmSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createWorkspace, writeLibrary } from '../testing';

import { angularMajor } from './angularMajor';

const MINOR = '17.1.0';
const INVALID_PEERS: Record<string, string>[] = [{}, { '@angular/core': '>=17.0.0' }];

describe('angularMajor', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('reads the major version of the @angular/core peer dependency', () => {
        writeLibrary(root, MINOR);

        expect(angularMajor(root)).toBe(17);
    });

    it.each(INVALID_PEERS)('rejects the peer dependencies %j', (peerDependencies) => {
        writeLibrary(root, MINOR, peerDependencies);

        expect(() => angularMajor(root)).toThrow(`Expected an @angular/core peer dependency like ^17.3.0, got "${peerDependencies['@angular/core']}".`);
    });
});
