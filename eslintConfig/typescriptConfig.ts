import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import checkFile from 'eslint-plugin-check-file';

import { CONSTANTS } from './CONSTANTS';

const { CONSTANT_OUTSIDE_DATA_FILES, INDEX_EXPORT_ALL_ONLY, INDEX_SIBLINGS_ONLY, NO_CONST_IN_DESCRIBE, NO_INLINE_HTML, NO_SCRIPT_FOLDER_IMPORT, ONE_EXPORT } = CONSTANTS;
const CONVENTION_FOLDERS = ['scripts', 'eslintConfig'];

export const typescriptConfig = defineConfig([
    {
        extends: [angular.configs.tsRecommended],
        files: ['**/*.ts'],
        processor: angular.processInlineTemplates,
        rules: {
            /* Kept from angular-eslint 17's recommended set. */
            '@angular-eslint/component-class-suffix': 'error',
            '@angular-eslint/directive-class-suffix': 'error',
        },
    },
    {
        files: ['projects/angular-billboard/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': ['error', { prefix: 'angular', style: 'kebab-case', type: 'element' }],
            '@angular-eslint/directive-selector': ['error', { prefix: 'angular', style: 'camelCase', type: 'attribute' }],
        },
    },
    {
        files: ['projects/demo/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': ['error', { prefix: 'app', style: 'kebab-case', type: 'element' }],
            '@angular-eslint/directive-selector': ['error', { prefix: 'app', style: 'camelCase', type: 'attribute' }],
        },
    },
    {
        files: ['e2e/**/*.ts', 'examples/**/*.ts', 'projects/**/*.ts'],
        rules: { 'axym/match-file-name': 'off' }, // The Angular CLI dictates kebab-case names
    },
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
            'check-file/folder-naming-convention': ['error', { 'eslintConfig/**/': 'CAMEL_CASE', 'scripts/**/': 'CAMEL_CASE' }],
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
        ignores: ['**/*.d.ts', '**/*.test.ts', '**/index.ts'],
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, ONE_EXPORT, CONSTANT_OUTSIDE_DATA_FILES],
        },
    },
    {
        files: CONVENTION_FOLDERS.map((folder) => `${folder}/**/{CONFIG,CONSTANTS,DATA,LABELS}.ts`),
        rules: {
            'no-restricted-syntax': ['error', NO_INLINE_HTML, ONE_EXPORT],
        },
    },
]);
