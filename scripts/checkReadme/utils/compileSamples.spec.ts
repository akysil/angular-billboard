import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { compileSamples } from './compileSamples';

const FIXTURES = join('scripts', 'checkReadme', 'fixtures');
const VALID = join(FIXTURES, 'samplesValid.md');
const INVALID = join(FIXTURES, 'samplesInvalid.md');
const VALID_PATHS = ['src/app/greeting.component.ts', 'src/app/greeting.component.html'];
const MISSING_PROPERTY = "Property 'missing' does not exist on type 'GreetingComponent'";
const PROJECTS_DIR = 'dist';
const COMPILE_TIMEOUT = 60_000;

describe('compileSamples', () => {
    let projectDir: string;

    beforeEach(() => {
        mkdirSync(PROJECTS_DIR, { recursive: true });
        projectDir = mkdtempSync(join(PROJECTS_DIR, 'readme-samples-'));
    });

    afterEach(() => {
        rmSync(projectDir, { force: true, recursive: true });
    });

    it(
        'compiles samples that type-check, templates included',
        () => {
            expect(compileSamples(VALID, projectDir)).toBe(`Compiled ${VALID_PATHS.length} samples from ${VALID}.`);
            expect(VALID_PATHS.every((path) => existsSync(join(projectDir, path)))).toBe(true);
        },
        COMPILE_TIMEOUT,
    );

    it(
        'reports template errors with the compiler output',
        () => {
            expect(() => compileSamples(INVALID, projectDir)).toThrow(MISSING_PROPERTY);
        },
        COMPILE_TIMEOUT,
    );
});
