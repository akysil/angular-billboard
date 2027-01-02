import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { SemVer } from 'semver';

import { getLockedVersion } from './helpers';
import { PackageLock, ReleaseDemo } from './models';

const DEMO_DIR = 'demo';
const LOCK_FILE = 'package-lock.json';

/** `dir/demo/` is the demo build; `dir/package-lock.json`, from the release tag, gives the versions it was built with. */
export function readRelease({ dir, version }: { dir: string; version: string }): ReleaseDemo {
    new SemVer(version);

    const lock = JSON.parse(readFileSync(join(dir, LOCK_FILE), 'utf8')) as PackageLock;

    return {
        angular: getLockedVersion({ lock, name: '@angular/core', release: version }),
        billboard: getLockedVersion({ lock, name: 'billboard.js', release: version }),
        demo: join(dir, DEMO_DIR),
        version,
    };
}
