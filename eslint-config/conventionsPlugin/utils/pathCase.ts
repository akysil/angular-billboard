import path from 'node:path';

import type { Rule } from 'eslint';

import { CAMEL_CASE } from './CAMEL_CASE';
import { layoutSegments } from './layoutSegments';
import { PASCAL_CASE } from './PASCAL_CASE';
import { UPPER_SNAKE_CASE } from './UPPER_SNAKE_CASE';

export const pathCase: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        Program: (program): void => {
            const file = path.basename(context.filename).replace(/(\.spec)?\.ts$/, '');

            for (const segment of layoutSegments(context)
                .slice(0, -1)
                .filter((part) => !CAMEL_CASE.test(part))) {
                context.report({ data: { segment }, messageId: 'folder', node: program });
            }

            if (![CAMEL_CASE, PASCAL_CASE, UPPER_SNAKE_CASE].some((pattern) => pattern.test(file))) {
                context.report({ data: { file }, messageId: 'file', node: program });
            }
        },
    }),
    meta: {
        messages: {
            file: '"{{file}}" must be named after its export: camelCase, PascalCase or UPPER_SNAKE_CASE.',
            folder: '"{{segment}}" must be a camelCase folder name.',
        },
        schema: [],
        type: 'suggestion',
    },
};
