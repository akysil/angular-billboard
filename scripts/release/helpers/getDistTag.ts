const MAIN_BRANCH = 'main';
const LATEST_TAG = 'latest';
const LINE_BRANCH_PATTERN = /^v(\d+)\.x$/;

/** `ngN` keeps an older line's `vN.x` branch from taking over `latest`. */
export function getDistTag({ angular, branch }: { angular: number; branch: string }): string {
    if (branch === MAIN_BRANCH) {
        return LATEST_TAG;
    }

    const match = LINE_BRANCH_PATTERN.exec(branch);

    if (!match || Number(match[1]) !== angular) {
        throw new Error(`Expected branch ${MAIN_BRANCH} or v${angular}.x for the Angular ${angular} line, got "${branch}".`);
    }

    return `ng${angular}`;
}
