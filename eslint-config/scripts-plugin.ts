import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

import type { AST, ESLint, Rule } from 'eslint';

const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
/** Folders that hold shared code or spec helpers, not a script. */
const SHARED_FOLDERS = new Set(['models', 'testing', 'utils']);
const SIBLING = /^\.\/[^/]+$/;

/** The path segments of a linted file below `scripts/`. */
function scriptSegments(context: Rule.RuleContext): string[] {
    return path.relative(path.join(context.cwd, 'scripts'), context.filename).split(path.sep);
}

/** Whether `source`, imported from `file`, is a script folder or its index.ts. */
function isScriptFolder(context: Rule.RuleContext, source: string): boolean {
    if (!source.startsWith('.')) {
        return false;
    }

    const target = path.resolve(path.dirname(context.filename), source.replace(/\/index(\.ts)?$/, ''));
    const [name = '', ...rest] = path.relative(path.join(context.cwd, 'scripts'), target).split(path.sep);

    return rest.length === 0 && !name.startsWith('..') && !SHARED_FOLDERS.has(name) && existsSync(target) && statSync(target).isDirectory();
}

/** How many symbols a top-level statement exports. */
function exportCount(statement: AST.Program['body'][number]): number {
    if (statement.type === 'ExportAllDeclaration' || statement.type === 'ExportDefaultDeclaration') {
        return 1;
    }

    if (statement.type !== 'ExportNamedDeclaration') {
        return 0;
    }

    if (statement.declaration?.type === 'VariableDeclaration') {
        return statement.declaration.declarations.length;
    }

    return statement.declaration ? 1 : statement.specifiers.length;
}

const barrel: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        Program: (program): void => {
            const segments = scriptSegments(context);

            if (segments.length === 2 && !SHARED_FOLDERS.has(segments[0])) {
                const [statement, ...extra] = program.body;
                const expected = `./${segments[0]}`;

                if (statement?.type !== 'ExportAllDeclaration' || statement.source.value !== expected || extra.length > 0) {
                    context.report({ data: { expected }, messageId: 'script', node: program });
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
            script: "A script folder's index.ts holds only `export * from '{{expected}}';`.",
            shared: "An index.ts in utils/, models/ or testing/ holds only `export * from './fileName';` lines.",
        },
        schema: [],
        type: 'problem',
    },
};

const camelCasePath: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        Program: (program): void => {
            for (const segment of scriptSegments(context).map((part) => part.replace(/(\.spec)?\.ts$/, ''))) {
                if (!CAMEL_CASE.test(segment)) {
                    context.report({ data: { segment }, messageId: 'name', node: program });
                }
            }
        },
    }),
    meta: { messages: { name: '"{{segment}}" must be camelCase inside scripts/.' }, schema: [], type: 'suggestion' },
};

const noScriptImport: Rule.RuleModule = {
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

const oneExport: Rule.RuleModule = {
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

/** Lint rules for the layout of `scripts/`, see the Conventions in CONTRIBUTING.md. */
export const scriptsPlugin: ESLint.Plugin = {
    rules: { barrel, 'camel-case-path': camelCasePath, 'no-script-import': noScriptImport, 'one-export': oneExport },
};
