import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildSite, compareVersions, fillTemplate, main, parseVersion, readRelease, type ReleaseDemo, renderIndex } from './demo-site';

const ANGULAR = '17.3.12';
const ANGULAR_NEXT = '18.0.0';
const BILLBOARD = '4.1.5';
const BILLBOARD_MAJOR = 4;

const FIRST = '17.0.0';
const PATCH = '17.0.1';
const MINOR = '17.1.0';
const NEXT_LINE = '18.0.0';
const LINE = 'v17';
const LINE_MAJOR = 17;
const NEXT_LINE_DIR = 'v18';

const INDEX = 'index.html';
const LOCK = 'package-lock.json';
const ANGULAR_PACKAGE = 'node_modules/@angular/core';
const BILLBOARD_PACKAGE = 'node_modules/billboard.js';

const INVALID_VERSIONS = ['17', '17.0', 'v17.0.0', '17.0.0-rc.0', '17.0.0 '];
const INVALID_BILLBOARD = 'latest';
const UNSAFE_VERSION = '<b>"&"</b>';
const ESCAPED_VERSION = '&lt;b&gt;&quot;&amp;&quot;&lt;/b&gt;';

const TSX = resolve('node_modules/.bin/tsx');
const SCRIPT = resolve('scripts/deploy-demo.ts');

const LINE_VALUES = { billboard: BILLBOARD, billboardMajor: String(BILLBOARD_MAJOR), line: LINE, major: String(LINE_MAJOR), version: FIRST };
const RAW_HTML = '<i>x</i>';
const SITE_LINE = { angular: ANGULAR, billboard: BILLBOARD, major: LINE_MAJOR, snapshots: [FIRST], version: FIRST };

/** Creates an extracted release under `<releases>/<version>/`: a demo whose index.html contains the version, and a lockfile. */
function release(releases: string, version: string, packages: Record<string, { version?: string }> = defaultPackages(version)): string {
    const dir = join(releases, version);

    mkdirSync(join(dir, 'demo'), { recursive: true });
    writeFileSync(join(dir, 'demo', INDEX), version);
    writeFileSync(join(dir, 'demo', `main-${version}.js`), '');
    writeFileSync(join(dir, LOCK), JSON.stringify({ packages }));

    return dir;
}

/** The lockfile entries of a release built with the Angular major matching `version`. */
function defaultPackages(version: string): Record<string, { version: string }> {
    return {
        [ANGULAR_PACKAGE]: { version: version === NEXT_LINE ? ANGULAR_NEXT : ANGULAR },
        [BILLBOARD_PACKAGE]: { version: BILLBOARD },
    };
}

/** Reads a file of `site`. */
function read(site: string, ...path: string[]): string {
    return readFileSync(join(site, ...path), 'utf8');
}

describe('demo site', () => {
    let root: string;
    let releases: string;
    let site: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'demo-site-'));
        releases = join(root, 'releases');
        site = join(root, 'site');
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    describe('parseVersion', () => {
        it('parses a plain version', () => {
            expect(parseVersion(PATCH)).toEqual([LINE_MAJOR, 0, 1]);
        });

        it.each(INVALID_VERSIONS)('rejects "%s"', (version) => {
            expect(() => parseVersion(version)).toThrow(`Expected a version like 17.0.0, got "${version}".`);
        });
    });

    describe('compareVersions', () => {
        it('orders by major, then minor, then patch', () => {
            expect(compareVersions(NEXT_LINE, MINOR)).toBeGreaterThan(0);
            expect(compareVersions(MINOR, PATCH)).toBeGreaterThan(0);
            expect(compareVersions('17.0.2', '17.0.10')).toBeLessThan(0);
            expect(compareVersions(FIRST, FIRST)).toBe(0);
        });
    });

    describe('readRelease', () => {
        it('reads the Angular and billboard.js versions from the lockfile', () => {
            const dir = release(releases, FIRST);

            expect(readRelease(dir, FIRST)).toEqual({ angular: ANGULAR, billboard: BILLBOARD, demo: join(dir, 'demo'), version: FIRST });
        });

        it.each([ANGULAR_PACKAGE, BILLBOARD_PACKAGE])('rejects a lockfile without %s', (name) => {
            const packages = defaultPackages(FIRST);

            delete packages[name];

            const dir = release(releases, FIRST, packages);
            const label = name.replace('node_modules/', '');

            expect(() => readRelease(dir, FIRST)).toThrow(`The lockfile of ${FIRST} has no version of ${label}.`);
        });

        it('rejects a lockfile without packages', () => {
            const dir = release(releases, FIRST);

            writeFileSync(join(dir, LOCK), '{}');

            expect(() => readRelease(dir, FIRST)).toThrow(`The lockfile of ${FIRST} has no version of @angular/core.`);
        });

        it('rejects a folder that is not named after a version', () => {
            expect(() => readRelease(release(releases, FIRST), INVALID_BILLBOARD)).toThrow(`Expected a version like 17.0.0, got "${INVALID_BILLBOARD}".`);
        });
    });

    describe('buildSite', () => {
        it('publishes the line folder, the snapshot folder and the index', () => {
            const lines = buildSite([readRelease(release(releases, FIRST), FIRST)], site);

            expect(lines).toEqual([SITE_LINE]);
            expect(read(site, LINE, INDEX)).toBe(FIRST);
            expect(read(site, LINE, FIRST, INDEX)).toBe(FIRST);
            expect(read(site, '.nojekyll')).toBe('');
            expect(read(site, INDEX)).toContain(`<a href="${LINE}/">${FIRST}</a>`);
        });

        it('serves the highest version of each line and keeps every snapshot', () => {
            const demos = [MINOR, NEXT_LINE, FIRST, PATCH].map((version) => readRelease(release(releases, version), version));
            const lines = buildSite(demos, site);

            expect(lines.map(({ snapshots, version }) => [version, snapshots])).toEqual([
                [NEXT_LINE, [NEXT_LINE]],
                [MINOR, [MINOR, PATCH, FIRST]],
            ]);
            expect(read(site, LINE, INDEX)).toBe(MINOR);
            expect(read(site, NEXT_LINE_DIR, INDEX)).toBe(NEXT_LINE);
            expect(existsSync(join(site, LINE, `main-${FIRST}.js`))).toBe(false);
            expect(readdirSync(join(site, LINE)).filter((entry) => entry.startsWith(LINE_MAJOR.toString()))).toEqual([FIRST, PATCH, MINOR].sort());

            for (const version of [FIRST, PATCH, MINOR]) {
                expect(read(site, LINE, version, INDEX)).toBe(version);
            }

            const index = read(site, INDEX);

            expect(index).toContain(`<a href="${LINE}/${MINOR}/">${MINOR}</a>, <a href="${LINE}/${PATCH}/">${PATCH}</a>, <a href="${LINE}/${FIRST}/">${FIRST}</a>`);
            expect(index.indexOf(`${NEXT_LINE_DIR}/`)).toBeLessThan(index.indexOf(`${LINE}/`));
        });

        it('replaces whatever the output folder held before', () => {
            const stale = 'stale.html';

            mkdirSync(site, { recursive: true });
            writeFileSync(join(site, stale), '');

            buildSite([readRelease(release(releases, FIRST), FIRST)], site);

            expect(existsSync(join(site, stale))).toBe(false);
        });

        it('rejects a version whose major differs from the Angular major', () => {
            const demo: ReleaseDemo = { ...readRelease(release(releases, NEXT_LINE), NEXT_LINE), angular: ANGULAR };

            expect(() => buildSite([demo], site)).toThrow(`Version ${NEXT_LINE} does not match Angular ${ANGULAR}: the major versions must be equal.`);
            expect(existsSync(site)).toBe(false);
        });

        it('rejects an invalid billboard.js version', () => {
            const demo: ReleaseDemo = { ...readRelease(release(releases, FIRST), FIRST), billboard: INVALID_BILLBOARD };

            expect(() => buildSite([demo], site)).toThrow(`Expected a version like 17.0.0, got "${INVALID_BILLBOARD}".`);
        });
    });

    describe('renderIndex', () => {
        it('lists each line with its install command and snapshots', () => {
            const index = renderIndex([SITE_LINE]);

            expect(index).toContain(`<td>${LINE_MAJOR}</td>`);
            expect(index).toContain(`<a href="${LINE}/">${FIRST}</a>`);
            expect(index).toContain(`<code>npm install angular-billboard@${LINE_MAJOR} billboard.js@${BILLBOARD_MAJOR}</code>`);
            expect(index).toContain(`<a href="${LINE}/${FIRST}/">${FIRST}</a>`);
        });

        it('escapes the versions it lists', () => {
            expect(renderIndex([{ ...SITE_LINE, version: UNSAFE_VERSION }])).toContain(ESCAPED_VERSION);
        });

        it('renders an empty table without lines', () => {
            expect(renderIndex([])).toContain('<tbody>\n\n        </tbody>');
        });
    });

    describe('fillTemplate', () => {
        it('escapes text values', () => {
            expect(fillTemplate('snapshot', { line: LINE, version: UNSAFE_VERSION })).toBe(`<a href="${LINE}/${ESCAPED_VERSION}/">${ESCAPED_VERSION}</a>`);
        });

        it('inserts HTML values as they are', () => {
            expect(fillTemplate('line', LINE_VALUES, { snapshots: RAW_HTML })).toContain(`<td>${RAW_HTML}</td>`);
        });

        it('rejects a placeholder without a value', () => {
            expect(() => fillTemplate('snapshot', { line: LINE })).toThrow('Template snapshot.html has no value for {{version}}.');
        });
    });

    describe('main', () => {
        it('builds the site from every release folder and reports what each line serves', () => {
            release(releases, FIRST);
            release(releases, PATCH);
            release(releases, NEXT_LINE);

            expect(main(['--releases', releases, '--site', site])).toBe(`Built the site from 3 release(s): ${NEXT_LINE_DIR}/ serves ${NEXT_LINE}, ${LINE}/ serves ${PATCH}.`);
            expect(read(site, LINE, FIRST, INDEX)).toBe(FIRST);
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

    describe('deploy-demo command', () => {
        it('builds the site and prints a summary', () => {
            release(releases, FIRST);

            const result = spawnSync(TSX, [SCRIPT, '--releases', releases, '--site', site], { encoding: 'utf8' });

            expect(result.status).toBe(0);
            expect(result.stdout).toBe(`Built the site from 1 release(s): ${LINE}/ serves ${FIRST}.\n`);
            expect(read(site, LINE, INDEX)).toBe(FIRST);
        });

        it('exits with an error message on invalid input', () => {
            const result = spawnSync(TSX, [SCRIPT], { encoding: 'utf8' });

            expect(result.status).toBe(1);
            expect(result.stderr).toBe('Missing required options: --releases, --site.\n');
        });
    });
});
