import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

import type { AST, ESLint, Rule } from 'eslint';

const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
const PASCAL_CASE = /^[A-Z][a-zA-Z0-9]*$/;
const UPPER_SNAKE_CASE = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/;
/** The case each kind of exported declaration takes. */
const EXPORT_CASES: Record<string, { cases: RegExp[]; label: string }> = {
    ClassDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    FunctionDeclaration: { cases: [CAMEL_CASE], label: 'camelCase' },
    TSEnumDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    TSInterfaceDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    TSTypeAliasDeclaration: { cases: [PASCAL_CASE], label: 'PascalCase' },
    VariableDeclaration: { cases: [CAMEL_CASE, UPPER_SNAKE_CASE], label: 'camelCase or UPPER_SNAKE_CASE' },
};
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

const pathCase: Rule.RuleModule = {
    create: (context): Rule.RuleListener => ({
        Program: (program): void => {
            const file = path.basename(context.filename).replace(/(\.spec)?\.ts$/, '');

            for (const segment of scriptSegments(context)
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
            folder: '"{{segment}}" must be camelCase inside scripts/.',
        },
        schema: [],
        type: 'suggestion',
    },
};

/** The name and declaration kind of a named export, as the TypeScript parser gives them. */
interface ExportedName {
    kind?: string;
    name: string;
}

/** The names a top-level statement exports. */
function exportedNames(statement: AST.Program['body'][number]): ExportedName[] {
    if (statement.type !== 'ExportNamedDeclaration') {
        return [];
    }

    const declaration = statement.declaration as null | undefined | { declarations?: { id: { name: string } }[]; id: { name: string }; type: string };

    if (!declaration) {
        return statement.specifiers.map((specifier) => ({ name: (specifier.exported as { name: string }).name }));
    }

    const ids = declaration.declarations?.map((item) => item.id) ?? [declaration.id];

    return ids.map((id) => ({ kind: declaration.type, name: id.name }));
}

const exportName: Rule.RuleModule = {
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
    rules: { barrel, 'export-name': exportName, 'no-script-import': noScriptImport, 'one-export': oneExport, 'path-case': pathCase },
};
