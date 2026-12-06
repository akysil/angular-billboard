import type { ViteUserConfig } from 'vitest/config';

export default {
    esbuild: { include: /\.(?:[cm]?ts|[jt]sx)$/ },
    test: {
        coverage: {
            exclude: ['**/*.spec.ts'],
            include: ['projects/angular-billboard/schematics/**/*.{ts,cts}'],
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
        include: ['projects/angular-billboard/schematics/**/*.spec.ts'],
    },
} satisfies ViteUserConfig;
