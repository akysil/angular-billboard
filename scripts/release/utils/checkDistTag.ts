import { compareVersions } from '../../utils';

const NO_VERSION = 'none';

/** Fails when publishing `version` would move the dist-tag back; `current` is `none` when the dist-tag does not exist yet. */
export function checkDistTag(version: string, current: string): string {
    if (current !== NO_VERSION && compareVersions(version, current) < 0) {
        throw new Error(`Version ${version} is older than ${current}, which the dist-tag already points to.`);
    }

    return `Version ${version} can take the dist-tag from ${current}.`;
}
