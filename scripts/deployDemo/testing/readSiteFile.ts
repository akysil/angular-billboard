import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Reads a file of a built site.
 *
 * @param site - The site folder.
 * @param path - The path segments of the file inside the site.
 * @returns The file content.
 */
export function readSiteFile(site: string, ...path: string[]): string {
    return readFileSync(join(site, ...path), 'utf8');
}
