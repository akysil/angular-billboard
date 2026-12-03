import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

import { jsonConfig, scriptsConfig, templateConfig, typescriptConfig } from './eslint-config';

export default defineConfig([
    globalIgnores(['dist/', 'coverage/', '.angular/', 'node_modules/', 'package-lock.json']),
    typescriptConfig,
    scriptsConfig,
    templateConfig,
    jsonConfig,
    prettierRecommended,
]);
