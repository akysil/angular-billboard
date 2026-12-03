import { spawnSync } from 'node:child_process';

/**
 * Runs git in the workspace.
 *
 * @param root - The workspace root.
 * @param args - The git arguments.
 * @returns The standard output.
 * @throws Error with git's error output when git fails.
 */
export function git(root: string, ...args: string[]): string {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });

    if (result.status !== 0) {
        throw new Error(`git ${args.join(' ')} failed: ${result.stderr.trim()}`);
    }

    return result.stdout;
}
