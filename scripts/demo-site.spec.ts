import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { compareVersions, deployDemo, fillTemplate, main, parseVersion, renderIndex } from './demo-site';

const ANGULAR = '17.3.12';
const ANGULAR_NEXT = '18.0.0';
const BILLBOARD = '4.1.5';
const BILLBOARD_MAJOR = 4;
const PINNED_VERSIONS = ['--angular', ANGULAR, '--billboard', BILLBOARD];

const FIRST = '17.0.0';
const PATCH = '17.0.1';
const MINOR = '17.1.0';
const NEXT_LINE = '18.0.0';
const LINE = 'v17';
const LINE_MAJOR = 17;
const NEXT_LINE_DIR = 'v18';

const INDEX = 'index.html';
const INFO = 'demo.json';
const LATEST = 'latest';
const SNAPSHOT = 'snapshot';

const INVALID_VERSIONS = ['17', '17.0', 'v17.0.0', '17.0.0-rc.0', '17.0.0 '];
const INVALID_BILLBOARD = 'latest';
const UNSAFE_VERSION = '<b>"&"</b>';
const ESCAPED_VERSION = '&lt;b&gt;&quot;&amp;&quot;&lt;/b&gt;';

const TSX = resolve('node_modules/.bin/tsx');
const SCRIPT = resolve('scripts/deploy-demo.ts');

const LINE_VALUES = { billboard: BILLBOARD, billboardMajor: String(BILLBOARD_MAJOR), line: LINE, major: String(LINE_MAJOR), version: FIRST };
const RAW_HTML = '<i>x</i>';

/** Creates a fake demo build folder named `<version>-<kind>` under `root`, whose index.html contains that name. */
function build(root: string, version: string, kind: string): string {
    const name = `${version}-${kind}`;
    const dir = join(root, 'builds', name);

    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, INDEX), name);
    writeFileSync(join(dir, `main-${name}.js`), '');

    return dir;
}

/** Deploys fresh latest and snapshot builds of `version` into `site`. */
function deploy(root: string, site: string, version: string, angular = version === NEXT_LINE ? ANGULAR_NEXT : ANGULAR): { latestUpdated: boolean } {
    const latest = build(root, version, LATEST);
    const snapshot = build(root, version, SNAPSHOT);

    return deployDemo({ angular, billboard: BILLBOARD, latest, site, snapshot, version });
}

/** Reads a file of `site`. */
function read(site: string, ...path: string[]): string {
    return readFileSync(join(site, ...path), 'utf8');
}

describe('demo site', () => {
    let root: string;
    let site: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'demo-site-'));
        site = join(root, 'site');
        mkdirSync(site);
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

    describe('deployDemo', () => {
        it('publishes the line folder, the snapshot folder and the index', () => {
            expect(deploy(root, site, FIRST)).toEqual({ latestUpdated: true });

            expect(read(site, LINE, INDEX)).toBe(`${FIRST}-${LATEST}`);
            expect(read(site, LINE, FIRST, INDEX)).toBe(`${FIRST}-${SNAPSHOT}`);
            expect(JSON.parse(read(site, LINE, INFO))).toEqual({ angular: ANGULAR, billboard: BILLBOARD, version: FIRST });
            expect(read(site, '.nojekyll')).toBe('');
            expect(read(site, INDEX)).toContain(`<a href="${LINE}/">${FIRST}</a>`);
        });

        it('keeps other lines when deploying a second line', () => {
            deploy(root, site, FIRST);
            deploy(root, site, NEXT_LINE);

            expect(read(site, LINE, INDEX)).toBe(`${FIRST}-${LATEST}`);
            expect(read(site, LINE, FIRST, INDEX)).toBe(`${FIRST}-${SNAPSHOT}`);
            expect(read(site, NEXT_LINE_DIR, INDEX)).toBe(`${NEXT_LINE}-${LATEST}`);
            expect(read(site, NEXT_LINE_DIR, NEXT_LINE, INDEX)).toBe(`${NEXT_LINE}-${SNAPSHOT}`);

            const index = read(site, INDEX);

            expect(index).toContain(`<a href="${LINE}/">${FIRST}</a>`);
            expect(index).toContain(`<a href="${NEXT_LINE_DIR}/">${NEXT_LINE}</a>`);
            expect(index.indexOf(`${NEXT_LINE_DIR}/`)).toBeLessThan(index.indexOf(`${LINE}/`));
        });

        it('keeps unrelated files at the site root', () => {
            const file = 'CNAME';
            const content = 'example.com';

            writeFileSync(join(site, file), content);

            deploy(root, site, FIRST);

            expect(read(site, file)).toBe(content);
        });

        it('replaces the line folder with a newer version and keeps earlier snapshots', () => {
            deploy(root, site, FIRST);
            deploy(root, site, PATCH);

            expect(read(site, LINE, INDEX)).toBe(`${PATCH}-${LATEST}`);
            expect(existsSync(join(site, LINE, `main-${FIRST}-${LATEST}.js`))).toBe(false);
            expect(read(site, LINE, FIRST, INDEX)).toBe(`${FIRST}-${SNAPSHOT}`);
            expect(read(site, LINE, PATCH, INDEX)).toBe(`${PATCH}-${SNAPSHOT}`);
            expect(read(site, INDEX)).toContain(`<a href="${LINE}/${PATCH}/">${PATCH}</a>, <a href="${LINE}/${FIRST}/">${FIRST}</a>`);
        });

        it('only refreshes the snapshot when the line already serves a newer version', () => {
            deploy(root, site, FIRST);
            deploy(root, site, MINOR);

            expect(deploy(root, site, FIRST)).toEqual({ latestUpdated: false });

            expect(read(site, LINE, INDEX)).toBe(`${MINOR}-${LATEST}`);
            expect(JSON.parse(read(site, LINE, INFO))).toMatchObject({ version: MINOR });
            expect(readdirSync(join(site, LINE, FIRST))).toEqual([INDEX, `main-${FIRST}-${SNAPSHOT}.js`]);
        });

        it('rejects a version whose major differs from the Angular major', () => {
            expect(() => deploy(root, site, NEXT_LINE, ANGULAR)).toThrow(`Version ${NEXT_LINE} does not match Angular ${ANGULAR}: the major versions must be equal.`);
            expect(readdirSync(site)).toEqual([]);
        });

        it('rejects an invalid billboard.js version', () => {
            const latest = build(root, FIRST, LATEST);
            const snapshot = build(root, FIRST, SNAPSHOT);

            expect(() => deployDemo({ angular: ANGULAR, billboard: INVALID_BILLBOARD, latest, site, snapshot, version: FIRST })).toThrow(
                `Expected a version like 17.0.0, got "${INVALID_BILLBOARD}".`,
            );
        });
    });

    describe('renderIndex', () => {
        it('lists only line folders that have demo information', () => {
            const emptyLine = 'v19';
            const fileLine = 'v20';
            const otherFolder = 'assets';

            deploy(root, site, FIRST);
            mkdirSync(join(site, emptyLine));
            mkdirSync(join(site, otherFolder));
            writeFileSync(join(site, fileLine), '');

            const index = renderIndex(site);

            expect(index).toContain(`<td>${LINE_MAJOR}</td>`);
            expect(index).toContain(`<code>npm install angular-billboard@${LINE_MAJOR} billboard.js@${BILLBOARD_MAJOR}</code>`);
            expect(index).not.toContain(emptyLine);
            expect(index).not.toContain(fileLine);
            expect(index).not.toContain(otherFolder);
        });

        it('escapes values read from the demo information', () => {
            mkdirSync(join(site, LINE));
            writeFileSync(join(site, LINE, INFO), JSON.stringify({ angular: ANGULAR, billboard: BILLBOARD, version: UNSAFE_VERSION }));

            expect(renderIndex(site)).toContain(ESCAPED_VERSION);
        });

        it('renders an empty table for an empty site', () => {
            expect(renderIndex(site)).toContain('<tbody>\n\n        </tbody>');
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
        it('reports where the version was deployed', () => {
            const minorArgs = ['--version', MINOR, ...PINNED_VERSIONS, '--latest', build(root, MINOR, LATEST), '--snapshot', build(root, MINOR, SNAPSHOT), '--site', site];
            const firstArgs = ['--version', FIRST, ...PINNED_VERSIONS, '--latest', build(root, FIRST, LATEST), '--snapshot', build(root, FIRST, SNAPSHOT), '--site', site];

            expect(main(minorArgs)).toBe(`Deployed ${MINOR} to ${LINE}/ and ${LINE}/${MINOR}/.`);
            expect(main(firstArgs)).toBe(`Deployed ${FIRST} to ${LINE}/${FIRST}/ only: ${LINE}/ already serves a newer version.`);
        });

        it('reads the Angular and billboard.js versions from node_modules by default', () => {
            const { version: angular } = JSON.parse(readFileSync('node_modules/@angular/core/package.json', 'utf8')) as { version: string };
            const { version: billboard } = JSON.parse(readFileSync('node_modules/billboard.js/package.json', 'utf8')) as { version: string };
            const [major] = parseVersion(angular);
            const version = `${major}.0.0`;

            main(['--version', version, '--latest', build(root, version, LATEST), '--snapshot', build(root, version, SNAPSHOT), '--site', site]);

            expect(JSON.parse(read(site, `v${major}`, INFO))).toEqual({ angular, billboard, version });
        });

        it('requires every option', () => {
            expect(() => main(['--version', FIRST, '--site', site])).toThrow('Missing required options: --latest, --snapshot.');
        });

        it('rejects unknown options', () => {
            expect(() => main(['--force'])).toThrow();
        });
    });

    describe('deploy-demo command', () => {
        it('deploys and prints a summary', () => {
            const args = [SCRIPT, '--version', FIRST, ...PINNED_VERSIONS, '--latest', build(root, FIRST, LATEST), '--snapshot', build(root, FIRST, SNAPSHOT), '--site', site];
            const result = spawnSync(TSX, args, { encoding: 'utf8' });

            expect(result.status).toBe(0);
            expect(result.stdout).toBe(`Deployed ${FIRST} to ${LINE}/ and ${LINE}/${FIRST}/.\n`);
            expect(read(site, LINE, INDEX)).toBe(`${FIRST}-${LATEST}`);
        });

        it('exits with an error message on invalid input', () => {
            const result = spawnSync(TSX, [SCRIPT, '--version', FIRST], { encoding: 'utf8' });

            expect(result.status).toBe(1);
            expect(result.stderr).toBe('Missing required options: --latest, --site, --snapshot.\n');
        });
    });
});
