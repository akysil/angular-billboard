import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { LIBRARY_DIR } from '../utils';

import { PEERS } from './peers';

/**
 * Writes the library package.json of a test workspace.
 *
 * @param root - The workspace root.
 * @param version - The library version.
 * @param peerDependencies - The library's peer dependencies.
 */
export function writeLibrary(root: string, version: string, peerDependencies: Record<string, string> = PEERS): void {
    writeFileSync(join(root, LIBRARY_DIR, 'package.json'), `${JSON.stringify({ name: 'angular-billboard', peerDependencies, version }, null, 4)}\n`);
}
