import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { ReleaseDemo } from '../models';
import { createRelease, readSiteFile } from '../testing';

import { buildSite } from './buildSite';
import { readRelease } from './readRelease';

const ANGULAR = '17.3.12';
const BILLBOARD = '4.1.5';
const FIRST = '17.0.0';
const PATCH = '17.0.1';
const MINOR = '17.1.0';
const NEXT_LINE = '18.0.0';
const LINE = 'v17';
const LINE_MAJOR = 17;
const NEXT_LINE_DIR = 'v18';
const INDEX = 'index.html';
const INVALID_BILLBOARD = 'latest';
const SITE_LINE = { angular: ANGULAR, billboard: BILLBOARD, major: LINE_MAJOR, version: FIRST };

describe('buildSite', () => {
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

    it('publishes the line folder and the index', () => {
        const lines = buildSite([readRelease(createRelease(releases, FIRST), FIRST)], site);

        expect(lines).toEqual([SITE_LINE]);
        expect(readSiteFile(site, LINE, INDEX)).toBe(FIRST);
        expect(existsSync(join(site, LINE, FIRST))).toBe(false);
        expect(readSiteFile(site, '.nojekyll')).toBe('');
        expect(readSiteFile(site, INDEX)).toContain(`<a href="${LINE}/">${FIRST}</a>`);
    });

    it('serves only the highest version of each line', () => {
        const demos = [MINOR, NEXT_LINE, FIRST, PATCH].map((version) => readRelease(createRelease(releases, version), version));
        const lines = buildSite(demos, site);

        expect(lines.map(({ version }) => version)).toEqual([NEXT_LINE, MINOR]);
        expect(readSiteFile(site, LINE, INDEX)).toBe(MINOR);
        expect(readSiteFile(site, NEXT_LINE_DIR, INDEX)).toBe(NEXT_LINE);
        expect(existsSync(join(site, LINE, `main-${FIRST}.js`))).toBe(false);
        expect(readdirSync(join(site, LINE)).sort()).toEqual([INDEX, `main-${MINOR}.js`]);

        const index = readSiteFile(site, INDEX);

        expect(index).not.toContain(`${LINE}/${FIRST}/`);
        expect(index.indexOf(`${NEXT_LINE_DIR}/`)).toBeLessThan(index.indexOf(`${LINE}/`));
    });

    it('replaces whatever the output folder held before', () => {
        const stale = 'stale.html';

        mkdirSync(site, { recursive: true });
        writeFileSync(join(site, stale), '');

        buildSite([readRelease(createRelease(releases, FIRST), FIRST)], site);

        expect(existsSync(join(site, stale))).toBe(false);
    });

    it('rejects a version whose major differs from the Angular major', () => {
        const demo: ReleaseDemo = { ...readRelease(createRelease(releases, NEXT_LINE), NEXT_LINE), angular: ANGULAR };

        expect(() => buildSite([demo], site)).toThrow(`Version ${NEXT_LINE} does not match Angular ${ANGULAR}: the major versions must be equal.`);
        expect(existsSync(site)).toBe(false);
    });

    it('rejects an invalid billboard.js version', () => {
        const demo: ReleaseDemo = { ...readRelease(createRelease(releases, FIRST), FIRST), billboard: INVALID_BILLBOARD };

        expect(() => buildSite([demo], site)).toThrow(`Expected a version like 17.0.0, got "${INVALID_BILLBOARD}".`);
    });
});
