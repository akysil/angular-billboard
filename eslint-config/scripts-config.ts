import { defineConfig } from 'eslint/config';

import { scriptsPlugin } from './scripts-plugin';

export const scriptsConfig = defineConfig([
    {
        files: ['scripts/**/*.ts'],
        plugins: { scripts: scriptsPlugin },
        rules: { 'scripts/camel-case-path': 'error', 'scripts/no-script-import': 'error' },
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
        rules: { 'scripts/one-export': 'error' },
    },
]);
