import type { AST } from 'eslint';

/** How many symbols a top-level statement exports. */
export function exportCount(statement: AST.Program['body'][number]): number {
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
