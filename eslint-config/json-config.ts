import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import jsonc from 'eslint-plugin-jsonc';

const sortKeys: Linter.RuleEntry = ['error', 'asc', { caseSensitive: false, natural: true }];

export const jsonConfig = defineConfig([
    {
        extends: [jsonc.configs['flat/recommended-with-json']],
        files: ['**/*.json'],
        ignores: ['**/tsconfig*.json'],
        rules: { 'jsonc/sort-keys': sortKeys },
    },
    {
        extends: [jsonc.configs['flat/recommended-with-jsonc']],
        files: ['**/tsconfig*.json'],
        rules: { 'jsonc/sort-keys': sortKeys },
    },
]);
