import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { escapeHtml } from './escapeHtml';

/** Replaces each `{{name}}` placeholder: `text` values escaped, `html` values as they are. */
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
