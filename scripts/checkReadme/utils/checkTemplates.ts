import { posix } from 'node:path';

import type { Sample } from '../models';

import { componentTemplateUrls } from './componentTemplateUrls';

/**
 * Checks that every HTML sample is the `templateUrl` of a component in a TypeScript sample.
 *
 * @param samples - The samples.
 * @throws Error naming the first HTML sample that no component uses.
 */
export function checkTemplates(samples: Sample[]): void {
    const templates = new Set(
        samples.filter(({ path }) => path.endsWith('.ts')).flatMap(({ code, path }) => componentTemplateUrls(code, path).map((url) => posix.join(posix.dirname(path), url))),
    );
    const unused = samples.find(({ path }) => path.endsWith('.html') && !templates.has(path));

    if (unused) {
        throw new Error(`The HTML sample ${unused.path} is not the templateUrl of a component in any TypeScript sample, so it would not be compiled.`);
    }
}
