import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import Mustache from 'mustache';

/** Renders `templates/<name>.html` with Mustache: `{{name}}` escapes its value, `{{{name}}}` inserts HTML as it is. */
export function fillTemplate(name: string, view: Record<string, string>): string {
    return Mustache.render(readFileSync(join(__dirname, '..', 'templates', `${name}.html`), 'utf8').trimEnd(), view);
}
