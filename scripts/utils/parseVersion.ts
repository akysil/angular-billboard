import type { Version } from '../models';

const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * Parses a plain `major.minor.patch` version.
 *
 * @param version - The version to parse.
 * @returns The major, minor and patch numbers.
 */
export function parseVersion(version: string): Version {
    const match = VERSION_PATTERN.exec(version);

    if (!match) {
        throw new Error(`Expected a version like 17.0.0, got "${version}".`);
    }

    return [Number(match[1]), Number(match[2]), Number(match[3])];
}
