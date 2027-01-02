import { spawnSync } from 'node:child_process';

export function runGit({ args, root }: { args: string[]; root: string }): string {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });

    if (result.status !== 0) {
        throw new Error(`git ${args.join(' ')} failed: ${result.stderr.trim()}`);
    }

    return result.stdout;
}
