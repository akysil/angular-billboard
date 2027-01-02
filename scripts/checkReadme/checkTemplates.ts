import { posix } from 'node:path';

import { getComponentTemplateUrls } from './helpers';
import { Sample } from './models';

/** Every HTML sample must be the `templateUrl` of a component in a TypeScript sample, so that the compiler checks it. */
export function checkTemplates({ samples }: { samples: Sample[] }): void {
    const templates = new Set(
        samples
            .filter(({ path }) => path.endsWith('.ts'))
            .flatMap(({ code, path }) => getComponentTemplateUrls({ code, fileName: path }).map((url) => posix.join(posix.dirname(path), url))),
    );
    const unused = samples.find(({ path }) => path.endsWith('.html') && !templates.has(path));

    if (unused) {
        throw new Error(`The HTML sample ${unused.path} is not the templateUrl of a component in any TypeScript sample, so it would not be compiled.`);
    }
}
