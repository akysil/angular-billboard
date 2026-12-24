const CONSTANT_CASE = '/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/';
const EXPORT_STATEMENT = ':matches(ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration)';

export const CONSTANTS = {
    CONSTANT_OUTSIDE_DATA_FILES: {
        message: 'An exported CONSTANT_CASE object goes in CONFIG.ts, CONSTANTS.ts, DATA.ts or LABELS.ts.',
        selector: `ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > Identifier.id[name=${CONSTANT_CASE}], ExportSpecifier > Identifier.exported[name=${CONSTANT_CASE}]`,
    },
    INDEX_EXPORT_ALL_ONLY: {
        message: "An index.ts holds only `export * from './fileName';` lines.",
        selector: 'Program > :not(ExportAllDeclaration[exportKind="value"])',
    },
    INDEX_SIBLINGS_ONLY: {
        message: "An index.ts re-exports sibling files only: `export * from './fileName';`.",
        selector: 'ExportAllDeclaration[source.value!=/^\\.\\/[^/]+$/], ExportAllDeclaration[exported!=null]',
    },
    NO_CONST_IN_DESCRIBE: {
        message: 'Declare constants, functions and classes at the top level of the test file.',
        selector:
            ':matches(CallExpression[callee.name="describe"], CallExpression[callee.object.name="describe"], CallExpression[callee.callee.object.name="describe"]) > :function > BlockStatement > :matches(VariableDeclaration[kind="const"], FunctionDeclaration, ClassDeclaration)',
    },
    NO_INLINE_HTML: {
        message: 'Keep HTML in a standalone .html file (templateUrl, or a templates/ folder for scripts).',
        selector: 'Literal[value=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i], TemplateElement[value.raw=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i]',
    },
    NO_SCRIPT_FOLDER_IMPORT: {
        message: 'Import from helpers/ or models/, not from a script folder: importing it runs the script.',
        regex: '^\\.\\.(/\\.\\.)*(/(index(\\.ts)?)?)?$',
    },
    ONE_EXPORT: {
        message: 'Export one symbol per file.',
        selector: `Program > ${EXPORT_STATEMENT} ~ ${EXPORT_STATEMENT}, ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:nth-child(2), ExportNamedDeclaration > ExportSpecifier:nth-child(2), ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > :matches(ObjectPattern, ArrayPattern) > :nth-child(2)`,
    },
};
