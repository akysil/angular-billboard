/**
 * Escapes text for HTML.
 *
 * @param value - The text.
 * @returns The text with `&`, `<`, `>` and `"` escaped.
 */
export function escapeHtml(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
