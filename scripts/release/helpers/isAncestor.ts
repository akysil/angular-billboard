import { spawnSync } from 'node:child_process';

export function isAncestor({ root, tag }: { root: string; tag: string }): boolean {
    return spawnSync('git', ['merge-base', '--is-ancestor', tag, 'HEAD'], { cwd: root }).status === 0;
}
