import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createRelease, readSiteFile } from './testing';

const FIRST = '17.0.0';
const TSX = resolve('node_modules/.bin/tsx');
const SCRIPT = resolve('scripts/deployDemo');

describe('deployDemo command', () => {
    let root: string;
    let releases: string;
    let site: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'deploy-demo-'));
        releases = join(root, 'releases');
        site = join(root, 'site');
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    it('builds the site and prints a summary', () => {
        createRelease(releases, FIRST);

        const result = spawnSync(TSX, [SCRIPT, '--releases', releases, '--site', site], { encoding: 'utf8' });

        expect(result.status).toBe(0);
        expect(result.stdout).toBe(`Built the site from 1 release(s): v17/ serves ${FIRST}.\n`);
        expect(readSiteFile(site, 'v17', 'index.html')).toBe(FIRST);
    });

    it('exits with an error message on invalid input', () => {
        const result = spawnSync(TSX, [SCRIPT], { encoding: 'utf8' });

        expect(result.status).toBe(1);
        expect(result.stderr).toBe('Missing required options: --releases, --site.\n');
    });
});
