import { spawnSync } from 'node:child_process';

/**
 * Runs git in a test workspace, as a test identity.
 *
 * @param root - The workspace root.
 * @param args - The git arguments.
 * @throws Error with git's error output when git fails.
 */
export function runGit(root: string, ...args: string[]): void {
    const result = spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { cwd: root, encoding: 'utf8' });

    if (result.status !== 0) {
        throw new Error(result.stderr);
    }
}
