import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import Handlebars from 'handlebars';

/** Renders `templates/<name>.html`: `{{name}}` escapes its value, `{{{name}}}` inserts HTML as it is, and a missing value throws. */
export function fillTemplate({ name, view }: { name: string; view: Record<string, string> }): string {
    return Handlebars.compile(readFileSync(join(__dirname, '..', 'templates', `${name}.html`), 'utf8').trimEnd(), { strict: true })(view);
}
