import type { AST } from 'eslint';

import type { ExportedName } from '../models';

/** The names a top-level statement exports. */
export function exportedNames(statement: AST.Program['body'][number]): ExportedName[] {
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
