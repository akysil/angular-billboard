import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { CONSTANTS } from '../CONSTANTS';
import { LibraryPackage } from '../models';

export function readLibrary({ root }: { root: string }): LibraryPackage {
    return JSON.parse(readFileSync(join(root, CONSTANTS.LIBRARY_DIR, 'package.json'), 'utf8')) as LibraryPackage;
}
