const MAIN_BRANCH = 'main';
const LATEST_TAG = 'latest';
const LINE_BRANCH_PATTERN = /^v(\d+)\.x$/;

/**
 * Picks the npm dist-tag for releases from a branch: `latest` on `main`, which holds the newest line,
 * and `ngN` on the `vN.x` maintenance branch of an older line, so that it never takes over `latest`.
 *
 * @param branch - The branch the release workflow runs on.
 * @param angular - The Angular major version of the line on that branch.
 * @returns The dist-tag.
 */
export function distTag(branch: string, angular: number): string {
    if (branch === MAIN_BRANCH) {
        return LATEST_TAG;
    }

    const match = LINE_BRANCH_PATTERN.exec(branch);

    if (!match || Number(match[1]) !== angular) {
        throw new Error(`Expected branch ${MAIN_BRANCH} or v${angular}.x for the Angular ${angular} line, got "${branch}".`);
    }

    return `ng${angular}`;
}
