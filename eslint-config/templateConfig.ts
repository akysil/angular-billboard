import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';

export const templateConfig = defineConfig([
    {
        extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
        files: ['**/*.html'],
        ignores: ['examples/*/src/index.html', 'projects/*/src/index.html', 'scripts/*/templates/*.html'],
    },
]);
