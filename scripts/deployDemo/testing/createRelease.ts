import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { defaultPackages } from './defaultPackages';

/**
 * Creates an extracted release under `<releases>/<version>/`: a demo whose index.html contains the version, and a lockfile.
 *
 * @param releases - The folder holding the releases.
 * @param version - The library version of the release.
 * @param packages - The lockfile `packages` entries.
 * @returns The folder of the release.
 */
export function createRelease(releases: string, version: string, packages: Record<string, { version?: string }> = defaultPackages(version)): string {
    const dir = join(releases, version);

    mkdirSync(join(dir, 'demo'), { recursive: true });
    writeFileSync(join(dir, 'demo', 'index.html'), version);
    writeFileSync(join(dir, 'demo', `main-${version}.js`), '');
    writeFileSync(join(dir, 'package-lock.json'), JSON.stringify({ packages }));

    return dir;
}
