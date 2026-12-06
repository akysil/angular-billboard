const UPPER_SNAKE_CASE = '/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/';
const EXPORT_STATEMENT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration)';

export const NO_INLINE_HTML = {
    message: 'Keep HTML in a standalone .html file (templateUrl, or a templates/ folder for scripts).',
    selector: 'Literal[value=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i], TemplateElement[value.raw=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i]',
};

export const NO_CONST_IN_DESCRIBE = {
    message: 'Declare constants, functions and classes at the top level of the spec file; only `let` variables belong inside describe.',
    selector:
        ':matches(CallExpression[callee.name="describe"], CallExpression[callee.object.name="describe"], CallExpression[callee.callee.object.name="describe"]) > :function > BlockStatement > :matches(VariableDeclaration[kind="const"], FunctionDeclaration, ClassDeclaration)',
};

export const ONE_EXPORT = {
    message: 'Export one symbol per file.',
    selector: `Program > ${EXPORT_STATEMENT} ~ ${EXPORT_STATEMENT}, ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:nth-child(2), ExportNamedDeclaration > ExportSpecifier:nth-child(2), ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > :matches(ObjectPattern, ArrayPattern) > :nth-child(2)`,
};

export const CONSTANT_OUTSIDE_CONSTANTS = {
    message: "An exported UPPER_SNAKE_CASE constant goes in the folder's CONSTANTS.ts.",
    selector: `ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > Identifier.id[name=${UPPER_SNAKE_CASE}], ExportSpecifier > Identifier.exported[name=${UPPER_SNAKE_CASE}]`,
};

export const INDEX_EXPORT_ALL_ONLY = {
    message: "A barrel index.ts holds only `export * from './fileName';` lines.",
    selector: 'Program > :not(ExportAllDeclaration[exportKind="value"])',
};

export const INDEX_SIBLINGS_ONLY = {
    message: "An index.ts re-exports sibling files only: `export * from './fileName';`.",
    selector: 'ExportAllDeclaration[source.value!=/^\\.\\/[^/]+$/], ExportAllDeclaration[exported!=null]',
};

export const NO_SCRIPT_FOLDER_IMPORT = {
    message: 'Import from utils/ or models/, not from a script folder: importing it runs the script.',
    regex: '^\\.\\.(/\\.\\.)*(/(index(\\.ts)?)?)?$',
};
