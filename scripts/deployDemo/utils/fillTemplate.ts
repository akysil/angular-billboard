import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { escapeHtml } from './escapeHtml';

/**
 * Fills a template from `scripts/deployDemo/templates/` by replacing each `{{name}}` placeholder.
 *
 * @param name - The template file name, without `.html`.
 * @param text - Placeholder values inserted as escaped text.
 * @param html - Placeholder values inserted as HTML, unescaped.
 * @returns The filled template, without its trailing newline.
 */
export function fillTemplate(name: string, text: Record<string, string>, html: Record<string, string> = {}): string {
    const template = readFileSync(join(__dirname, '..', 'templates', `${name}.html`), 'utf8').trimEnd();

    return template.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
        if (key in html) {
            return html[key];
        }

        if (key in text) {
            return escapeHtml(text[key]);
        }

        throw new Error(`Template ${name}.html has no value for ${placeholder}.`);
    });
}
