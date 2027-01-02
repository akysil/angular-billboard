import ts from 'typescript';

export function getComponentTemplateUrls({ code, fileName }: { code: string; fileName: string }): string[] {
    const source = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest);

    return source.statements.filter(ts.isClassDeclaration).flatMap((declaration) =>
        (ts.getDecorators(declaration) ?? []).flatMap(({ expression }) => {
            const isComponent = ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === 'Component';
            const [metadata] = isComponent ? expression.arguments : [];

            if (!metadata || !ts.isObjectLiteralExpression(metadata)) {
                return [];
            }

            return metadata.properties.flatMap((property) =>
                ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && property.name.text === 'templateUrl' && ts.isStringLiteralLike(property.initializer)
                    ? [property.initializer.text]
                    : [],
            );
        }),
    );
}
