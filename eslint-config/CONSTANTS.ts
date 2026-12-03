/** The `no-restricted-syntax` entry for HTML written inside TypeScript. */
export const NO_INLINE_HTML = {
    message: 'Keep HTML in a standalone .html file (templateUrl, or a templates/ folder for scripts).',
    selector: 'Literal[value=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i], TemplateElement[value.raw=/(?<![\\w])<(!doctype|[a-z][\\w-]*[\\s>])/i]',
};
