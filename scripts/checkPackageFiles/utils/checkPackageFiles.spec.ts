import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { checkPackageFiles } from './checkPackageFiles';
import { PACKAGE_FILES } from './PACKAGE_FILES';

const PACKAGE_DIR = 'package';
const CONTENT = 'MIT License\n';
const CHANGED = 'Changed\n';
const [LICENSE, README] = PACKAGE_FILES;

describe('checkPackageFiles', () => {
    let root: string;
    let packageDir: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'package-files-'));
        packageDir = join(root, PACKAGE_DIR);
        mkdirSync(packageDir);
        for (const file of PACKAGE_FILES) {
            writeFileSync(join(root, file), CONTENT);
        }
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('passes when the package has every file with the original content', () => {
        for (const file of PACKAGE_FILES) {
            writeFileSync(join(packageDir, file), CONTENT);
        }

        expect(checkPackageFiles(packageDir, root)).toBe(`${packageDir} contains ${PACKAGE_FILES.join(' and ')}.`);
    });

    it('names every missing or changed file', () => {
        writeFileSync(join(packageDir, README), CHANGED);

        expect(() => checkPackageFiles(packageDir, root)).toThrow(
            `The package does not contain the repository's ${PACKAGE_FILES.join(' and ')}: ${join(packageDir, LICENSE)} is missing; ${join(packageDir, README)} differs from ${join(root, README)}.`,
        );
    });
});
