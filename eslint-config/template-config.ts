import angularTemplate from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';
import type { ESLint, Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

/* angular-eslint types its plugin and configs for an older ESLint API; ESLint 10 runs them unchanged. */
const plugin = angularTemplate as unknown as ESLint.Plugin;
const rules = { ...angularTemplate.configs.recommended.rules, ...angularTemplate.configs.accessibility.rules } as Linter.RulesRecord;

export const templateConfig = defineConfig([
    {
        files: ['**/*.html'],
        ignores: ['examples/*/src/index.html', 'projects/*/src/index.html', 'scripts/*/templates/*.html'],
        languageOptions: { parser: angularTemplateParser },
        plugins: { '@angular-eslint/template': plugin },
        rules,
    },
]);
