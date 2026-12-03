import { join } from 'node:path';

import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';

import { scriptsPlugin } from './scripts-plugin';

const SCRIPTS = join(process.cwd(), 'scripts');
const RULES = scriptsPlugin.rules ?? {};

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

/** The absolute path of a file below `scripts/`. */
function script(...path: string[]): string {
    return join(SCRIPTS, ...path);
}

ruleTester.run('path-case', RULES['path-case'], {
    invalid: [
        { code: '', errors: [{ data: { segment: 'deploy-demo' }, messageId: 'folder' }], filename: script('deploy-demo', 'deployDemo.ts') },
        { code: '', errors: [{ data: { segment: 'Models' }, messageId: 'folder' }], filename: script('release', 'Models', 'ReleasePlan.ts') },
        { code: '', errors: [{ data: { file: 'Parse_version' }, messageId: 'file' }], filename: script('utils', 'Parse_version.spec.ts') },
        { code: '', errors: [{ data: { file: 'parse-version' }, messageId: 'file' }], filename: script('utils', 'parse-version.ts') },
    ],
    valid: [
        { code: '', filename: script('deployDemo', 'utils', 'fillTemplate.ts') },
        { code: '', filename: script('utils', 'parseVersion.spec.ts') },
        { code: '', filename: script('release', 'models', 'ReleasePlan.ts') },
        { code: '', filename: script('release', 'utils', 'LIBRARY_DIR.ts') },
    ],
});

ruleTester.run('export-name', RULES['export-name'], {
    invalid: [
        {
            code: 'export function parseVersion(): void {}',
            errors: [{ data: { file: 'ParseVersion', name: 'parseVersion' }, messageId: 'file' }],
            filename: script('utils', 'ParseVersion.ts'),
        },
        {
            code: 'export type ReleasePlan = string;',
            errors: [{ data: { file: 'releasePlan', name: 'ReleasePlan' }, messageId: 'file' }],
            filename: script('release', 'models', 'releasePlan.ts'),
        },
        {
            code: 'export interface releasePlan {}',
            errors: [{ data: { label: 'PascalCase', name: 'releasePlan' }, messageId: 'case' }],
            filename: script('release', 'models', 'releasePlan.ts'),
        },
        {
            code: 'export function ParseVersion(): void {}',
            errors: [{ data: { label: 'camelCase', name: 'ParseVersion' }, messageId: 'case' }],
            filename: script('utils', 'ParseVersion.ts'),
        },
        {
            code: 'export const LibraryDir = 1;',
            errors: [{ data: { label: 'camelCase or UPPER_SNAKE_CASE', name: 'LibraryDir' }, messageId: 'case' }],
            filename: script('release', 'utils', 'LibraryDir.ts'),
        },
        { code: 'const a = 1;\nexport { a as b };', errors: [{ data: { file: 'a', name: 'b' }, messageId: 'file' }], filename: script('utils', 'a.ts') },
    ],
    valid: [
        { code: 'export function parseVersion(): void {}', filename: script('utils', 'parseVersion.ts') },
        { code: 'export type Version = [number];', filename: script('models', 'Version.ts') },
        { code: 'export class Plan {}\nexport default 1;', filename: script('utils', 'Plan.ts') },
        { code: 'export enum Kind { A }', filename: script('models', 'Kind.ts') },
        { code: "export const LIBRARY_DIR = 'x';", filename: script('release', 'utils', 'LIBRARY_DIR.ts') },
        { code: 'export const peers = {};', filename: script('release', 'testing', 'peers.ts') },
        { code: 'const a = 1;\nexport { a };', filename: script('utils', 'a.ts') },
        { code: 'export const a = 1, b = 2;', filename: script('utils', 'a.ts') },
        { code: "import { main } from './utils';\nmain();", filename: script('release', 'release.ts') },
    ],
});

ruleTester.run('one-export', RULES['one-export'], {
    invalid: [
        { code: 'export const a = 1, b = 2;', errors: [{ data: { count: '2' }, messageId: 'many' }], filename: script('utils', 'a.ts') },
        { code: 'export function a(): void {}\nexport type B = string;', errors: [{ data: { count: '2' }, messageId: 'many' }], filename: script('utils', 'a.ts') },
        { code: 'const a = 1;\nconst b = 2;\nexport { a, b };', errors: [{ data: { count: '2' }, messageId: 'many' }], filename: script('utils', 'a.ts') },
        { code: "export default 1;\nexport * from './b';", errors: [{ data: { count: '2' }, messageId: 'many' }], filename: script('utils', 'a.ts') },
    ],
    valid: [
        { code: 'export function a(): void {}', filename: script('utils', 'a.ts') },
        { code: "import { main } from './utils';\nmain();", filename: script('release', 'release.ts') },
    ],
});

ruleTester.run('barrel', RULES['barrel'], {
    invalid: [
        { code: "export { parseVersion } from './parseVersion';", errors: [{ messageId: 'shared' }], filename: script('utils', 'index.ts') },
        { code: "export * from '../models';\nconst a = 1;", errors: [{ messageId: 'shared' }, { messageId: 'shared' }], filename: script('release', 'utils', 'index.ts') },
        { code: "export * from './utils';", errors: [{ data: { expected: './release' }, messageId: 'script' }], filename: script('release', 'index.ts') },
        { code: "export * from './release';\nexport * from './utils';", errors: [{ messageId: 'script' }], filename: script('release', 'index.ts') },
        { code: '', errors: [{ messageId: 'script' }], filename: script('release', 'index.ts') },
    ],
    valid: [
        { code: "export * from './compareVersions';\nexport * from './parseVersion';", filename: script('utils', 'index.ts') },
        { code: "export * from './ReleasePlan';", filename: script('release', 'models', 'index.ts') },
        { code: "export * from './release';", filename: script('release', 'index.ts') },
    ],
});

ruleTester.run('no-script-import', RULES['no-script-import'], {
    invalid: [
        { code: "import { main } from '..';", errors: [{ messageId: 'script' }], filename: script('release', 'utils', 'main.spec.ts') },
        { code: "import '../../release/index';", errors: [{ messageId: 'script' }], filename: script('release', 'utils', 'main.spec.ts') },
        { code: "import '../deployDemo/index.ts';", errors: [{ messageId: 'script' }], filename: script('utils', 'parseVersion.ts') },
    ],
    valid: [
        { code: "import { parseVersion } from '../../utils';", filename: script('release', 'utils', 'alignVersion.ts') },
        { code: "import type { ReleasePlan } from '../models';", filename: script('release', 'utils', 'formatPlan.ts') },
        { code: "import { createWorkspace } from './testing';", filename: script('release', 'release.spec.ts') },
        { code: "import { join } from 'node:path';", filename: script('release', 'utils', 'git.ts') },
        { code: "import '../missing';", filename: script('release', 'utils', 'git.ts') },
        { code: "import '../../release.ts';", filename: script('release', 'utils', 'git.ts') },
    ],
});
