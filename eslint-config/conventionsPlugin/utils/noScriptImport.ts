import type { Rule } from 'eslint';

import { isScriptFolder } from './isScriptFolder';

export const noScriptImport: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        ImportDeclaration: (node): void => {
            if (typeof node.source.value === 'string' && isScriptFolder(context, node.source.value)) {
                context.report({ messageId: 'script', node });
            }
        },
    }),
    meta: {
        messages: { script: 'Import from utils/ or models/, not from a script folder: importing it runs the script.' },
        schema: [],
        type: 'problem',
    },
};
