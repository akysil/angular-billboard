import { spawnSync } from 'node:child_process';

/**
 * Checks whether a tag is on the current branch.
 *
 * @param root - The workspace root.
 * @param tag - The git tag.
 * @returns Whether the tag is an ancestor of `HEAD`.
 */
export function isAncestor(root: string, tag: string): boolean {
    return spawnSync('git', ['merge-base', '--is-ancestor', tag, 'HEAD'], { cwd: root }).status === 0;
}
