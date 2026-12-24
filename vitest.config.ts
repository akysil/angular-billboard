import type { ViteUserConfig } from 'vitest/config';

export default {
    test: {
        coverage: {
            exclude: ['**/*.test.ts'],
            include: ['projects/angular-billboard/schematics/**/*.ts'],
            provider: 'v8',
            reporter: ['text', 'html', 'lcov'],
            reportsDirectory: 'coverage/schematics',
            thresholds: {
                branches: 100,
                functions: 100,
                lines: 100,
                statements: 100,
            },
        },
        include: ['projects/angular-billboard/schematics/**/*.test.ts'],
    },
} satisfies ViteUserConfig;
