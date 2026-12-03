/* The repository's custom lint restrictions, in one place. Each entry is an option of `no-restricted-syntax`, or of `no-restricted-imports` patterns. */

/** Matches any export statement. */
const EXPORT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration)';

/** No HTML inside TypeScript. */
export const NO_INLINE_HTML = {
    message: 'Keep HTML in a standalone .html file (templateUrl, or a templates/ folder for scripts).',
    selector: 'Literal[value=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i], TemplateElement[value.raw=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i]',
};

/** No constants, functions or classes inside a spec's `describe`. */
export const NO_CONST_IN_DESCRIBE = {
    message: 'Declare constants, functions and classes at the top level of the spec file; only `let` variables belong inside describe.',
    selector:
        ':matches(CallExpression[callee.name="describe"], CallExpression[callee.object.name="describe"], CallExpression[callee.callee.object.name="describe"]) > :function > BlockStatement > :matches(VariableDeclaration[kind="const"], FunctionDeclaration, ClassDeclaration)',
};

/** One exported symbol per file. */
export const ONE_EXPORT = {
    message: 'Export one symbol per file.',
    selector: `Program > ${EXPORT} ~ ${EXPORT}, ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:nth-child(2), ExportNamedDeclaration > ExportSpecifier:nth-child(2)`,
};

/** Exported UPPER_SNAKE_CASE constants only in CONSTANTS.ts. */
export const CONSTANT_OUTSIDE_CONSTANTS = {
    message: "An exported UPPER_SNAKE_CASE constant goes in the folder's CONSTANTS.ts.",
    selector: 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > Identifier.id[name=/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/]',
};

/** An index.ts holds only `export *` statements. */
export const INDEX_EXPORT_ALL_ONLY = { message: "An index.ts holds only `export * from './fileName';` lines.", selector: 'Program > :not(ExportAllDeclaration)' };

/** An index.ts re-exports sibling files only. */
export const INDEX_SIBLINGS_ONLY = {
    message: "An index.ts re-exports sibling files only: `export * from './fileName';`.",
    selector: 'ExportAllDeclaration[source.value!=/^\\.\\/[^/]+$/], ExportAllDeclaration[exported!=null]',
};

/** No import of a script's own folder, which runs the script. */
export const NO_SCRIPT_FOLDER_IMPORT = {
    message: 'Import from utils/ or models/, not from a script folder: importing it runs the script.',
    regex: '^\\.\\.(/\\.\\.)*(/index(\\.ts)?)?$',
};
