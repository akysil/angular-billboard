import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createWorkspace, writeLibrary } from './testing';

const MINOR = '17.1.0';
const TSX = resolve('node_modules/.bin/tsx');
const SCRIPT = resolve('scripts/release');

describe('release command', () => {
    let root: string;

    beforeEach(() => {
        root = createWorkspace();
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('prints the plan', () => {
        writeLibrary(root, MINOR);

        const result = spawnSync(TSX, [SCRIPT, 'plan', 'main'], { cwd: root, encoding: 'utf8' });

        expect(result.status).toBe(0);
        expect(result.stdout).toBe(`mode=release\ndistTag=latest\ntag=v${MINOR}\nversion=${MINOR}\n`);
    });

    it('exits with an error message on invalid input', () => {
        const result = spawnSync(TSX, [SCRIPT], { cwd: root, encoding: 'utf8' });

        expect(result.status).toBe(1);
        expect(result.stderr).toBe('Expected a command, align, check-dist-tag, plan, plan-tag, got "".\n');
    });
});
