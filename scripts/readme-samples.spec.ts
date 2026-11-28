import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { compileSamples, extractSamples } from './readme-samples';

const FIXTURES = join('scripts', 'fixtures');
const VALID = join(FIXTURES, 'samples-valid.md');
const INVALID = join(FIXTURES, 'samples-invalid.md');
const UNUSED_TEMPLATE = join(FIXTURES, 'samples-unused-template.md');
const VALID_PATHS = ['src/app/greeting.component.ts', 'src/app/greeting.component.html'];
const MISSING_PROPERTY = "Property 'missing' does not exist on type 'GreetingComponent'";
// The project must be inside the workspace so that @angular/core resolves from node_modules.
const PROJECTS_DIR = 'dist';
const COMPILE_TIMEOUT = 60_000;

const TS_PATH = 'src/app/options.ts';
const TS_CODE = 'export const answer = 42;\n';
const TS_SAMPLE = { code: TS_CODE, path: TS_PATH };
const COMPONENT_PATH = 'src/app/chart.component.ts';
const COMPONENT_CODE = "@Component({ selector: 'app-chart', templateUrl: './chart.component.html' })\nexport class ChartComponent {}\n";
const TEMPLATE_PATH = 'src/app/chart.component.html';
const OTHER_TEMPLATE_PATH = 'src/app/other.component.html';
const TEMPLATE_CODE = '{{ answer }}\n';
const OUTSIDE_PATHS = ['../options.ts', 'src/../../options.ts', '/tmp/options.ts'];
const BACKSLASH_PATHS = ['..\\outside.ts', 'src\\app\\options.ts', 'src/app\\options.ts'];
const EQUIVALENT_PATHS = ['src/app/./options.ts', 'src/app/example/../options.ts', 'src//app/options.ts'];

describe('README samples', () => {
    describe('extractSamples', () => {
        it('returns TypeScript and HTML samples with their paths, and skips other languages', () => {
            expect(extractSamples(readFileSync(VALID, 'utf8')).map(({ path }) => path)).toEqual(VALID_PATHS);
        });

        it('keeps the code of a sample', () => {
            expect(extractSamples(`\`\`\`ts ${TS_PATH}\n${TS_CODE}\`\`\`\n`)).toEqual([TS_SAMPLE]);
        });

        it('reads typescript fences, tilde fences, longer fences and trailing whitespace', () => {
            expect(extractSamples(`~~~typescript ${TS_PATH}  \n${TS_CODE}~~~ \n`)).toEqual([TS_SAMPLE]);
            expect(extractSamples(`\`\`\`\`ts ${TS_PATH}\n${TS_CODE}\`\`\`\n\`\`\`\`\`\n`)).toEqual([{ code: `${TS_CODE}\`\`\`\n`, path: TS_PATH }]);
        });

        it('reads CRLF line endings', () => {
            expect(extractSamples(`\`\`\`ts ${TS_PATH}\r\n${TS_CODE.trimEnd()}\r\n\`\`\`\r\n`)).toEqual([TS_SAMPLE]);
        });

        it('removes the fence indentation of a sample in a list', () => {
            expect(extractSamples(`1. Add:\n\n    \`\`\`ts ${TS_PATH}\n    ${TS_CODE}\n    \`\`\`\n`)).toEqual([{ code: `${TS_CODE}\n`, path: TS_PATH }]);
        });

        it('skips languages that only match inherited object properties', () => {
            expect(extractSamples(`\`\`\`constructor ${TS_PATH}\n${TS_CODE}\`\`\`\n`)).toEqual([]);
        });

        it('skips the content of fences in other languages, including fences inside them', () => {
            expect(extractSamples(`\`\`\`\`md\n\`\`\`ts\n${TS_CODE}\`\`\`\n\`\`\`\`\n\n\`\`\`\n${TS_CODE}\`\`\`\n`)).toEqual([]);
        });

        it('rejects a sample without exactly one file path', () => {
            expect(() => extractSamples(`\`\`\`ts\n${TS_CODE}\`\`\`\n`)).toThrow(
                'The ts sample at line 1 needs exactly one file path after its language, like ```ts src/app/chart.component.ts.',
            );
            expect(() => extractSamples(`\n~~~html ${TEMPLATE_PATH} extra\n${TEMPLATE_CODE}~~~\n`)).toThrow(
                'The html sample at line 2 needs exactly one file path after its language, like ~~~html src/app/chart.component.html.',
            );
        });

        it.each(OUTSIDE_PATHS)('rejects the path %s outside the sample project', (path) => {
            expect(() => extractSamples(`\`\`\`ts ${path}\n${TS_CODE}\`\`\`\n`)).toThrow(`Sample path ${path} at line 1 must stay inside the sample project.`);
        });

        it.each(BACKSLASH_PATHS)('rejects the path %s with backslashes', (path) => {
            expect(() => extractSamples(`\`\`\`ts ${path}\n${TS_CODE}\`\`\`\n`)).toThrow(`Sample path ${path} at line 1 must use forward slashes.`);
        });

        it('rejects a path whose extension does not match the language', () => {
            expect(() => extractSamples(`\`\`\`typescript src/app/options.txt\n${TS_CODE}\`\`\`\n`)).toThrow(
                'The typescript sample at line 1 must use a .ts file path, got src/app/options.txt.',
            );
        });

        it.each(EQUIVALENT_PATHS)('rejects %s next to the same normalized path', (path) => {
            expect(() => extractSamples(`\`\`\`ts ${TS_PATH}\n${TS_CODE}\`\`\`\n\n\`\`\`ts ${path}\n${TS_CODE}\`\`\`\n`)).toThrow(`Two samples use the file path ${TS_PATH}.`);
        });

        it('rejects a sample that is not closed', () => {
            expect(() => extractSamples(`\`\`\`ts ${TS_PATH}\n${TS_CODE}`)).toThrow('The ts sample at line 1 is not closed.');
        });

        it('accepts an HTML sample that is the templateUrl of a component', () => {
            expect(
                extractSamples(`\`\`\`ts ${COMPONENT_PATH}\n${COMPONENT_CODE}\`\`\`\n\n\`\`\`html ${TEMPLATE_PATH}\n${TEMPLATE_CODE}\`\`\`\n`).map(({ path }) => path),
            ).toEqual([COMPONENT_PATH, TEMPLATE_PATH]);
        });

        it('rejects an HTML sample that only objects, comments or other decorators mention', () => {
            expect(() => extractSamples(readFileSync(UNUSED_TEMPLATE, 'utf8'))).toThrow(
                `The HTML sample ${TEMPLATE_PATH} is not the templateUrl of a component in any TypeScript sample, so it would not be compiled.`,
            );
        });

        it('rejects an HTML sample that no component uses as its templateUrl', () => {
            expect(() => extractSamples(`\`\`\`ts ${COMPONENT_PATH}\n${COMPONENT_CODE}\`\`\`\n\n\`\`\`html ${OTHER_TEMPLATE_PATH}\n${TEMPLATE_CODE}\`\`\`\n`)).toThrow(
                `The HTML sample ${OTHER_TEMPLATE_PATH} is not the templateUrl of a component in any TypeScript sample, so it would not be compiled.`,
            );
        });
    });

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
});
