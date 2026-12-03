import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parseVersion } from '../../utils';
import type { PackageLock, ReleaseDemo } from '../models';

import { lockedVersion } from './lockedVersion';

const DEMO_DIR = 'demo';
const LOCK_FILE = 'package-lock.json';

/** `dir/demo/` is the demo build; `dir/package-lock.json`, from the release tag, gives the versions it was built with. */
export function readRelease(dir: string, version: string): ReleaseDemo {
    parseVersion(version);

    const lock = JSON.parse(readFileSync(join(dir, LOCK_FILE), 'utf8')) as PackageLock;

    return {
        angular: lockedVersion(lock, '@angular/core', version),
        billboard: lockedVersion(lock, 'billboard.js', version),
        demo: join(dir, DEMO_DIR),
        version,
    };
}
