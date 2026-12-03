import { PEERS } from './PEERS';
import { runGit } from './runGit';
import { writeLibrary } from './writeLibrary';

/**
 * Writes the library package.json of a test workspace and commits it.
 *
 * @param root - The workspace root.
 * @param version - The library version.
 * @param peerDependencies - The library's peer dependencies.
 */
export function commitLibrary(root: string, version: string, peerDependencies: Record<string, string> = PEERS): void {
    writeLibrary(root, version, peerDependencies);
    runGit(root, 'add', '--all');
    runGit(root, 'commit', '--quiet', '--message', version);
}
