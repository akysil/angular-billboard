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
            // These entry scripts only forward to package-files.ts, readme-samples.ts, demo-site.ts and release-line.ts. CI runs the check-* scripts, and the specs run the other two in a child process, which coverage cannot see.
            exclude: ['**/*.spec.ts', 'scripts/check-package-files.ts', 'scripts/check-readme.ts', 'scripts/deploy-demo.ts', 'scripts/release.ts'],
            include: ['projects/angular-billboard/schematics/**/*.ts', 'projects/angular-billboard/src/**/*.ts', 'scripts/**/*.ts'],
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
        include: ['projects/**/*.spec.ts', 'scripts/**/*.spec.ts'],
        setupFiles: ['test-setup.ts'],
    },
});
