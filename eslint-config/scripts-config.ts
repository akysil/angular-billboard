import { defineConfig } from 'eslint/config';

import { scriptsPlugin } from './scripts-plugin';

export const scriptsConfig = defineConfig([
    {
        files: ['scripts/**/*.ts'],
        plugins: { scripts: scriptsPlugin },
        rules: { 'scripts/no-script-import': 'error', 'scripts/path-case': 'error' },
    },
    {
        files: ['scripts/**/index.ts'],
        plugins: { scripts: scriptsPlugin },
        rules: { 'scripts/barrel': 'error' },
    },
    {
        files: ['scripts/**/*.ts'],
        ignores: ['scripts/**/*.spec.ts', 'scripts/**/index.ts'],
        plugins: { scripts: scriptsPlugin },
        rules: { 'scripts/export-name': 'error', 'scripts/one-export': 'error' },
    },
]);
