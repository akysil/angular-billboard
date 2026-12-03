import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

import { conventionsConfig, jsonConfig, templateConfig, typescriptConfig } from './eslint-config';

export default defineConfig([
    globalIgnores(['dist/', 'coverage/', '.angular/', 'node_modules/', 'package-lock.json']),
    typescriptConfig,
    conventionsConfig,
    templateConfig,
    jsonConfig,
    prettierRecommended,
]);
