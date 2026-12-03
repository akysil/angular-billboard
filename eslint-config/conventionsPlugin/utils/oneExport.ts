import type { Rule } from 'eslint';

import { exportCount } from './exportCount';

export const oneExport: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        'Program:exit': (program): void => {
            const count = program.body.reduce((total, statement) => total + exportCount(statement), 0);

            if (count > 1) {
                context.report({ data: { count: String(count) }, messageId: 'many', node: program });
            }
        },
    }),
    meta: { messages: { many: 'Export one symbol per file; found {{count}}.' }, schema: [], type: 'suggestion' },
};
