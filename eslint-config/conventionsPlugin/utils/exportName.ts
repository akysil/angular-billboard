import path from 'node:path';

import type { Rule } from 'eslint';

import { CAMEL_CASE } from './CAMEL_CASE';
import { exportedNames } from './exportedNames';
import { PASCAL_CASE } from './PASCAL_CASE';
import { UPPER_SNAKE_CASE } from './UPPER_SNAKE_CASE';

/** The case each kind of exported declaration takes. */
const EXPORT_CASES: Record<string, { cases: RegExp[]; label: string }> = {
    ClassDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    FunctionDeclaration: { cases: [CAMEL_CASE], label: 'camelCase' },
    TSEnumDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    TSInterfaceDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    TSTypeAliasDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    VariableDeclaration: { cases: [CAMEL_CASE, UPPER_SNAKE_CASE], label: 'camelCase or UPPER_SNAKE_CASE' },
};

export const exportName: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        'Program:exit': (program): void => {
            const exported = program.body.flatMap(exportedNames);

            if (exported.length !== 1) {
                return;
            }

            const [{ kind, name }] = exported;
            const file = path.basename(context.filename, '.ts');
            const expected = kind ? EXPORT_CASES[kind] : undefined;

            if (name !== file) {
                context.report({ data: { file, name }, messageId: 'file', node: program });
            }

            if (expected && !expected.cases.some((pattern) => pattern.test(name))) {
                context.report({ data: { label: expected.label, name }, messageId: 'case', node: program });
            }
        },
    }),
    meta: {
        messages: {
            case: '"{{name}}" must be {{label}}.',
            file: '"{{file}}.ts" must be named exactly after its export "{{name}}".',
        },
        schema: [],
        type: 'suggestion',
    },
};
