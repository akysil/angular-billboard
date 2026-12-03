import { defineConfig } from 'eslint/config';
import checkFile from 'eslint-plugin-check-file';

import { NO_INLINE_HTML } from './CONSTANTS';

/** The folders that follow the Scripts and ESLint config conventions in CONTRIBUTING.md. */
const FOLDERS = ['scripts', 'eslint-config'];
const EXPORT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration)';

/** Lints the conventions that stock rules can check; CONTRIBUTING.md lists the rest, which review checks. */
export const conventionsConfig = defineConfig([
    {
        files: FOLDERS.map((folder) => `${folder}/**/*.ts`),
        ignores: ['**/*.d.ts'],
        plugins: { 'check-file': checkFile },
        rules: {
            'check-file/filename-naming-convention': ['error', { '**/*.ts': '[a-zA-Z]*([a-zA-Z0-9])' }, { ignoreMiddleExtensions: true }],
            'check-file/folder-naming-convention': ['error', { 'eslint-config/**/': 'CAMEL_CASE', 'scripts/**/': 'CAMEL_CASE' }],
        },
    },
    {
        files: ['scripts/**/*.ts'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        { message: 'Import from utils/ or models/, not from a script folder: importing it runs the script.', regex: '^\\.\\.(/\\.\\.)*(/index(\\.ts)?)?$' },
                    ],
                },
            ],
        },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/index.ts`),
        rules: {
            'no-restricted-syntax': [
                'error',
                NO_INLINE_HTML,
                { message: "An index.ts holds only `export * from './fileName';` lines.", selector: 'Program > :not(ExportAllDeclaration)' },
                {
                    message: "An index.ts re-exports sibling files only: `export * from './fileName';`.",
                    selector: 'ExportAllDeclaration[source.value!=/^\\.\\/[^/]+$/], ExportAllDeclaration[exported!=null]',
                },
            ],
        },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/*.ts`),
        // CONSTANTS.ts holds every exported constant of its folder.
        ignores: ['**/*.d.ts', '**/*.spec.ts', '**/index.ts', '**/CONSTANTS.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                NO_INLINE_HTML,
                {
                    message: 'Export one symbol per file.',
                    selector: `Program > ${EXPORT} ~ ${EXPORT}, ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:nth-child(2), ExportNamedDeclaration > ExportSpecifier:nth-child(2)`,
                },
                {
                    message: "An exported UPPER_SNAKE_CASE constant goes in the folder's CONSTANTS.ts.",
                    selector: 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > Identifier.id[name=/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/]',
                },
            ],
        },
    },
]);
