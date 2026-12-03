import { fileURLToPath } from 'node:url';

import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
    resolve: {
        // The demo imports the library by its package name. Its build resolves it to dist/ (tsconfig.json), the tests to the source (tsconfig.spec.json).
        alias: { 'angular-billboard': fileURLToPath(new URL('projects/angular-billboard/src/public-api.ts', import.meta.url)) },
    },
    test: {
        coverage: {
            // In scripts/, index.ts files only re-export, models/ only declare types, and testing/ helps the specs. A script's <name>.ts only runs its main: CI runs the check* scripts, and the specs run the other two in a child process, which coverage cannot see.
            exclude: [
                '**/*.spec.ts',
                'scripts/**/index.ts',
                'scripts/**/models/*.ts',
                'scripts/**/testing/*.ts',
                ...['checkPackageFiles', 'checkReadme', 'deployDemo', 'release'].map((name) => `scripts/${name}/${name}.ts`),
            ],
            include: ['eslint-config/scripts-plugin.ts', 'projects/angular-billboard/schematics/**/*.ts', 'projects/angular-billboard/src/**/*.ts', 'scripts/**/*.ts'],
            provider: 'v8',
            reporter: ['text', 'html', 'lcov'],
            thresholds: {
                branches: 100,
                functions: 100,
                lines: 100,
                statements: 100,
            },
        },
        environment: 'jsdom',
        globals: true,
        include: ['eslint-config/**/*.spec.ts', 'projects/**/*.spec.ts', 'scripts/**/*.spec.ts'],
        // In the default forks pool, a fork that ran a node-environment spec (ng-add) can hang loading the next jsdom spec.
        pool: 'threads',
        setupFiles: ['test-setup.ts'],
    },
});
