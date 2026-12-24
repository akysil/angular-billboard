import { defineConfig } from 'eslint/config';
import checkFile from 'eslint-plugin-check-file';

import {
    CONSTANT_OUTSIDE_CONSTANTS,
    INDEX_EXPORT_ALL_ONLY,
    INDEX_SIBLINGS_ONLY,
    NO_CONST_IN_DESCRIBE,
    NO_INLINE_HTML,
    NO_SCRIPT_FOLDER_IMPORT,
    ONE_EXPORT,
} from './CONSTANTS';

const CONVENTION_FOLDERS = ['scripts', 'eslint-config'];

export const conventionsConfig = defineConfig([
    {
        files: ['**/*.ts'],
        ignores: ['**/*.test.ts'],
        rules: { 'no-restricted-syntax': ['error', NO_INLINE_HTML] },
    },
    {
        files: ['**/*.test.ts'],
        rules: { 'no-restricted-syntax': ['error', NO_CONST_IN_DESCRIBE] },
    },
    {
        files: CONVENTION_FOLDERS.map((folder) => `${folder}/**/*.ts`),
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
        files: CONVENTION_FOLDERS.map((folder) => `${folder}/**/index.ts`),
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, INDEX_EXPORT_ALL_ONLY, INDEX_SIBLINGS_ONLY],
        },
    },
    {
        files: CONVENTION_FOLDERS.map((folder) => `${folder}/**/*.ts`),
        ignores: ['**/*.d.ts', '**/*.test.ts', '**/index.ts', '**/CONSTANTS.ts'],
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, ONE_EXPORT, CONSTANT_OUTSIDE_CONSTANTS],
        },
    },
]);
