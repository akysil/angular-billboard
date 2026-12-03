import angularTemplate from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';
import { defineConfig } from 'eslint/config';

export const templateConfig = defineConfig([
    {
        files: ['**/*.html'],
        ignores: ['examples/*/src/index.html', 'projects/*/src/index.html', 'scripts/templates/*.html'],
        languageOptions: { parser: angularTemplateParser },
        plugins: { '@angular-eslint/template': angularTemplate },
        rules: {
            ...angularTemplate.configs.recommended.rules,
            ...angularTemplate.configs.accessibility.rules,
        },
    },
]);
