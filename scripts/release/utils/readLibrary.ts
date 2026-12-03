import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { LibraryPackage } from '../models';

import { LIBRARY_DIR } from './LIBRARY_DIR';

/**
 * Reads the library's package.json.
 *
 * @param root - The workspace root.
 * @returns The library package.
 */
export function readLibrary(root: string): LibraryPackage {
    return JSON.parse(readFileSync(join(root, LIBRARY_DIR, 'package.json'), 'utf8')) as LibraryPackage;
}
