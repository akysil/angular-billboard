import type { PackageLock } from '../models';

/**
 * Reads the locked version of a package from a lockfile.
 *
 * @param lock - The lockfile.
 * @param name - The package name.
 * @param release - The library version of the release the lockfile belongs to, for the error message.
 * @returns The locked version.
 */
export function lockedVersion(lock: PackageLock, name: string, release: string): string {
    const version = lock.packages?.[`node_modules/${name}`]?.version;

    if (!version) {
        throw new Error(`The lockfile of ${release} has no version of ${name}.`);
    }

    return version;
}
