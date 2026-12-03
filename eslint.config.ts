import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import tseslint from 'typescript-eslint';

import { jsonConfig, templateConfig, typescriptConfig } from './eslint-config';

export default defineConfig([
    globalIgnores(['dist/', 'coverage/', '.angular/', 'node_modules/', 'package-lock.json']),
    typescriptConfig,
    templateConfig,
    jsonConfig,
    {
        extends: [tseslint.configs.disableTypeChecked],
        files: ['eslint.config.ts', 'eslint-config/**/*.ts'],
    },
    prettierRecommended,
]);
