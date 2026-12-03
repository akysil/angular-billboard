import { defineConfig } from 'eslint/config';
import jsonc from 'eslint-plugin-jsonc';

const sortKeys = ['error', 'asc', { caseSensitive: false, natural: true }] as const;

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
