import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { LIBRARY_DIR } from '../CONSTANTS';
import type { LibraryPackage } from '../models';

export function readLibrary(root: string): LibraryPackage {
    return JSON.parse(readFileSync(join(root, LIBRARY_DIR, 'package.json'), 'utf8')) as LibraryPackage;
}
