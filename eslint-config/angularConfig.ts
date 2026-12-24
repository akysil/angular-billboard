import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';

export const angularConfig = defineConfig([
    {
        extends: [angular.configs.tsRecommended],
        files: ['**/*.ts'],
        processor: angular.processInlineTemplates,
        rules: {
            /* Kept from angular-eslint 17's recommended set. */
            '@angular-eslint/component-class-suffix': 'error',
            '@angular-eslint/directive-class-suffix': 'error',
        },
    },
    {
        files: ['projects/angular-billboard/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': ['error', { prefix: 'angular', style: 'kebab-case', type: 'element' }],
            '@angular-eslint/directive-selector': ['error', { prefix: 'angular', style: 'camelCase', type: 'attribute' }],
        },
    },
    {
        files: ['projects/demo/**/*.ts'],
        rules: {
            '@angular-eslint/component-selector': ['error', { prefix: 'app', style: 'kebab-case', type: 'element' }],
            '@angular-eslint/directive-selector': ['error', { prefix: 'app', style: 'camelCase', type: 'attribute' }],
        },
    },
]);
