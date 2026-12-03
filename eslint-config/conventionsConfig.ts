import { defineConfig } from 'eslint/config';
import checkFile from 'eslint-plugin-check-file';

import { CONSTANT_OUTSIDE_CONSTANTS, INDEX_EXPORT_ALL_ONLY, INDEX_SIBLINGS_ONLY, NO_INLINE_HTML, NO_SCRIPT_FOLDER_IMPORT, ONE_EXPORT } from './CONSTANTS';

/** The folders that follow the Scripts and ESLint config conventions in CONTRIBUTING.md. */
const FOLDERS = ['scripts', 'eslint-config'];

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
                    patterns: [NO_SCRIPT_FOLDER_IMPORT],
                },
            ],
        },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/index.ts`),
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, INDEX_EXPORT_ALL_ONLY, INDEX_SIBLINGS_ONLY],
        },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/*.ts`),
        // CONSTANTS.ts holds every exported constant of its folder.
        ignores: ['**/*.d.ts', '**/*.spec.ts', '**/index.ts', '**/CONSTANTS.ts'],
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, ONE_EXPORT, CONSTANT_OUTSIDE_CONSTANTS],
        },
    },
]);
