import type { ESLint } from 'eslint';

import { barrel, exportName, noScriptImport, oneExport, pathCase } from './utils';

/** Lint rules for the layout of `scripts/` and `eslint-config/`, see the Conventions in CONTRIBUTING.md. */
export const conventionsPlugin: ESLint.Plugin = {
    rules: { barrel, 'export-name': exportName, 'no-script-import': noScriptImport, 'one-export': oneExport, 'path-case': pathCase },
};
