import { eslintConfig } from 'axym/eslint';

import { angularConfig, conventionsConfig, templateConfig } from './eslint-config';

// ESLint finds this file by name and loads its default export.
export default eslintConfig({
    ignores: ['.angular/', '.changeset/*.md', '!.changeset/README.md', 'out-tsc/', 'projects/angular-billboard/CHANGELOG.md'],
    overrides: [angularConfig, conventionsConfig, templateConfig],
});
