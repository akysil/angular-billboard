export const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
export const PASCAL_CASE = /^[A-Z][a-zA-Z0-9]*$/;
export const UPPER_SNAKE_CASE = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/;
/** Folders that hold shared code, not a script. */
export const SHARED_FOLDERS = new Set(['models', 'utils']);
