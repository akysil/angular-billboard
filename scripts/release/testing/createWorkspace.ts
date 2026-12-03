import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { LIBRARY_DIR } from '../utils';

import { runGit } from './runGit';

/**
 * Creates a temporary git workspace with a library folder and a `.changeset` folder holding only its README.
 *
 * @returns The workspace root.
 */
export function createWorkspace(): string {
    const root = mkdtempSync(join(tmpdir(), 'release-'));

    mkdirSync(join(root, LIBRARY_DIR), { recursive: true });
    mkdirSync(join(root, '.changeset'));
    writeFileSync(join(root, '.changeset', 'README.md'), '# Changesets\n');
    runGit(root, 'init', '--quiet');
    runGit(root, 'commit', '--quiet', '--allow-empty', '--message', 'init');

    return root;
}
