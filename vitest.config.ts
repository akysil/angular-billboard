import { vitestConfig } from 'axym/vitest';

// Vitest finds this file by name and loads its default export.
export default vitestConfig({
    overrides: {
        test: {
            coverage: {
                exclude: ['**/*.test.ts'],
                reporter: ['text', 'html', 'lcov'],
                reportsDirectory: 'coverage/schematics',
            },
            include: ['projects/angular-billboard/schematics/**/*.test.ts'],
        },
    },
    sources: ['projects/angular-billboard/schematics/**/*.ts'],
});
