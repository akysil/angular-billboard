import { compareVersions } from '../../utils';

const NO_VERSION = 'none';

/**
 * Checks that publishing a version under a dist-tag never moves that dist-tag back to an older version.
 *
 * @param version - The version to publish.
 * @param current - The version the dist-tag points to now, or `none` when it does not exist yet.
 * @returns A summary of the check.
 */
export function checkDistTag(version: string, current: string): string {
    if (current !== NO_VERSION && compareVersions(version, current) < 0) {
        throw new Error(`Version ${version} is older than ${current}, which the dist-tag already points to.`);
    }

    return `Version ${version} can take the dist-tag from ${current}.`;
}
