import type { PackageLock } from '../models';

export function lockedVersion({ lock, name, release }: { lock: PackageLock; name: string; release: string }): string {
    const version = lock.packages?.[`node_modules/${name}`]?.version;

    if (!version) {
        throw new Error(`The lockfile of ${release} has no version of ${name}.`);
    }

    return version;
}
