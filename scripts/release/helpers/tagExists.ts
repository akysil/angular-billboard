import { spawnSync } from 'node:child_process';

export function tagExists({ root, tag }: { root: string; tag: string }): boolean {
    const result = spawnSync('git', ['rev-parse', '--quiet', '--verify', `refs/tags/${tag}`], { cwd: root, encoding: 'utf8' });

    if (result.status !== 0 && result.status !== 1) {
        throw new Error(`Could not check git tag ${tag}: ${result.stderr.trim()}`);
    }

    return result.status === 0;
}
