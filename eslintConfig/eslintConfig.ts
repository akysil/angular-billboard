import { eslintConfig as sharedConfig } from 'axym/eslint';

import { htmlConfig } from './htmlConfig';
import { typescriptConfig } from './typescriptConfig';

export const eslintConfig = sharedConfig({
    ignores: ['.angular/', '.changeset/*.md', '!.changeset/README.md', 'out-tsc/', 'projects/angular-billboard/CHANGELOG.md'],
    overrides: [typescriptConfig, htmlConfig],
});
