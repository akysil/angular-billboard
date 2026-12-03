import path from 'node:path';

import angular from '@angular-eslint/eslint-plugin';
import angularTemplate from '@angular-eslint/eslint-plugin-template';
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import type { ESLint, Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import perfectionist from 'eslint-plugin-perfectionist';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import sortDestructureKeys from 'eslint-plugin-sort-destructure-keys';
import tsdoc from 'eslint-plugin-tsdoc';
import tseslint from 'typescript-eslint';

/* angular-eslint types its plugins and configs for an older ESLint API; ESLint 10 runs them unchanged. */
const angularPlugin = angular as unknown as ESLint.Plugin;
const angularRules = angular.configs.recommended.rules as Linter.RulesRecord;
const inlineTemplates = angularTemplate.processors['extract-inline-html'] as Linter.Processor;

const sortOptions = { ignoreCase: true, order: 'asc', type: 'natural' } as const;

export const typescriptConfig = defineConfig([
    {
        extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked, tseslint.configs.stylisticTypeChecked],
        files: ['**/*.ts', '**/*.mts'],
        languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: path.dirname(import.meta.dirname) } },
        plugins: {
            '@angular-eslint': angularPlugin,
            perfectionist,
            'simple-import-sort': simpleImportSort,
            'sort-destructure-keys': sortDestructureKeys,
            tsdoc,
        },
        processor: inlineTemplates,
        rules: {
            ...angularRules,
            /* Dropped from angular-eslint's recommended set after 17; kept so the rules stay as they were. */
            '@angular-eslint/component-class-suffix': 'error',
            '@angular-eslint/directive-class-suffix': 'error',
            '@typescript-eslint/explicit-function-return-type': 'error',
            '@typescript-eslint/explicit-module-boundary-types': 'error',
            '@typescript-eslint/member-ordering': [
                'error',
                {
                    default: {
                        memberTypes: [
                            'private-static-field',
                            'protected-static-field',
                            'public-static-field',
                            'private-instance-field',
                            'protected-instance-field',
                            'public-instance-field',
                            'constructor',
                            'public-instance-method',
                            'protected-instance-method',
                            'private-instance-method',
                            'public-static-method',
                            'protected-static-method',
                            'private-static-method',
                        ],
                        order: 'alphabetically',
                    },
                    interfaces: { order: 'alphabetically' },
                },
            ],
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-floating-promises': ['error', { ignoreIIFE: true, ignoreVoid: true }],
            '@typescript-eslint/no-invalid-void-type': 'error',
            '@typescript-eslint/no-shadow': 'error',
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
            '@typescript-eslint/prefer-enum-initializers': 'error',
            '@typescript-eslint/prefer-literal-enum-member': 'error',
            '@typescript-eslint/prefer-nullish-coalescing': 'error',
            '@typescript-eslint/prefer-optional-chain': 'error',
            '@typescript-eslint/restrict-template-expressions': 'off',
            '@typescript-eslint/switch-exhaustiveness-check': 'error',
            '@typescript-eslint/unified-signatures': 'error',
            'arrow-body-style': ['error', 'as-needed'],
            complexity: ['error', 15],
            eqeqeq: 'error',
            'no-alert': 'error',
            'no-console': 'error',
            'no-debugger': 'error',
            'no-multi-assign': 'error',
            'no-shadow': 'off',
            'no-throw-literal': 'error',
            'no-undef-init': 'error',
            'object-shorthand': ['error', 'always'],
            'perfectionist/sort-enums': ['error', sortOptions],
            'perfectionist/sort-interfaces': ['error', sortOptions],
            'perfectionist/sort-intersection-types': ['error', sortOptions],
            'perfectionist/sort-object-types': ['error', sortOptions],
            'perfectionist/sort-objects': ['error', sortOptions],
            'perfectionist/sort-union-types': ['error', sortOptions],
            'prefer-destructuring': 'error',
            'simple-import-sort/exports': 'error',
            'simple-import-sort/imports': [
                'error',
                {
                    groups: [
                        ['^\\^@'],
                        ['^node:'],
                        ['^@angular/'],
                        ['^@?\\w'],
                        ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
                        ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
                        ['^.+\\.s?css$'],
                    ],
                },
            ],
            'sort-destructure-keys/sort-destructure-keys': 'error',
            'spaced-comment': ['error', 'always', { block: { balanced: true } }],
            'tsdoc/syntax': 'error',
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
    {
        files: ['**/*.ts'],
        ignores: ['**/*.spec.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    message: 'Keep HTML in a standalone .html file (templateUrl, or a templates/ folder for scripts).',
                    selector: 'Literal[value=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i], TemplateElement[value.raw=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i]',
                },
            ],
        },
    },
    {
        extends: [vitest.configs.recommended],
        files: ['**/*.spec.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    message: 'Declare constants, functions and classes at the top level of the spec file; only `let` variables belong inside describe.',
                    selector:
                        ':matches(CallExpression[callee.name="describe"], CallExpression[callee.object.name="describe"], CallExpression[callee.callee.object.name="describe"]) > :function > BlockStatement > :matches(VariableDeclaration[kind="const"], FunctionDeclaration, ClassDeclaration)',
                },
            ],
        },
    },
]);
