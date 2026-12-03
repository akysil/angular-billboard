import type { Rule } from 'eslint';

import { layoutSegments } from './layoutSegments';
import { SHARED_FOLDERS } from './SHARED_FOLDERS';

const SIBLING = /^\.\/[^/]+$/;

export const barrel: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        Program: (program): void => {
            const segments = layoutSegments(context);

            if (segments.length === 2 && !SHARED_FOLDERS.has(segments[0])) {
                const [statement, ...extra] = program.body;
                const expected = `./${segments[0]}`;

                if (statement?.type !== 'ExportAllDeclaration' || statement.source.value !== expected || extra.length > 0) {
                    context.report({ data: { expected }, messageId: 'folder', node: program });
                }

                return;
            }

            for (const statement of program.body) {
                if (statement.type !== 'ExportAllDeclaration' || typeof statement.source.value !== 'string' || !SIBLING.test(statement.source.value)) {
                    context.report({ messageId: 'shared', node: statement });
                }
            }
        },
    }),
    meta: {
        messages: {
            folder: "A script or plugin folder's index.ts holds only `export * from '{{expected}}';`.",
            shared: "This index.ts holds only `export * from './fileName';` lines.",
        },
        schema: [],
        type: 'problem',
    },
};
