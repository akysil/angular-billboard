import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createRelease, readSiteFile } from '../testing';

import { main } from './main';

const FIRST = '17.0.0';
const PATCH = '17.0.1';
const NEXT_LINE = '18.0.0';

describe('main', () => {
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

    it('builds the site from every release folder and reports what each line serves', () => {
        createRelease(releases, FIRST);
        createRelease(releases, PATCH);
        createRelease(releases, NEXT_LINE);

        expect(main(['--releases', releases, '--site', site])).toBe(`Built the site from 3 release(s): v18/ serves ${NEXT_LINE}, v17/ serves ${PATCH}.`);
        expect(readSiteFile(site, 'v17', 'index.html')).toBe(PATCH);
    });

    it('rejects an empty releases folder', () => {
        mkdirSync(releases, { recursive: true });

        expect(() => main(['--releases', releases, '--site', site])).toThrow(`No releases found in ${releases}.`);
    });

    it('requires every option', () => {
        expect(() => main(['--site', site])).toThrow('Missing required options: --releases.');
    });

    it('rejects unknown options', () => {
        expect(() => main(['--force'])).toThrow();
    });
});
