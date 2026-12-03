import { defineConfig } from 'eslint/config';

import { conventionsPlugin } from './conventionsPlugin';

const FOLDERS = ['scripts', 'eslint-config'];

export const conventionsConfig = defineConfig([
    {
        files: FOLDERS.map((folder) => `${folder}/**/*.ts`),
        ignores: ['**/*.d.ts'],
        plugins: { conventions: conventionsPlugin },
        rules: { 'conventions/path-case': 'error' },
    },
    {
        // Only scripts run on import; eslint-config imports its plugin folder.
        files: ['scripts/**/*.ts'],
        plugins: { conventions: conventionsPlugin },
        rules: { 'conventions/no-script-import': 'error' },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/index.ts`),
        plugins: { conventions: conventionsPlugin },
        rules: { 'conventions/barrel': 'error' },
    },
    {
        files: FOLDERS.map((folder) => `${folder}/**/*.ts`),
        // CONSTANTS.ts holds every exported constant of its folder.
        ignores: ['**/*.d.ts', '**/*.spec.ts', '**/index.ts', '**/CONSTANTS.ts'],
        plugins: { conventions: conventionsPlugin },
        rules: { 'conventions/export-name': 'error', 'conventions/one-export': 'error' },
    },
]);
