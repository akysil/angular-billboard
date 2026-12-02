import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

/**
 * One major version line of the site: what `vN/` serves and every snapshot under it.
 */
export interface SiteLine {
    /** Angular version the served demo was built with. */
    angular: string;
    /** billboard.js version the served demo was built with. */
    billboard: string;
    /** Major version of the line. */
    major: number;
    /** Every released version of the line, highest first. */
    snapshots: string[];
    /** Library version served at the line folder. */
    version: string;
}

/**
 * One released demo build, as the deploy job extracts it from a GitHub Release.
 */
export interface ReleaseDemo {
    /** Angular version the demo was built with. */
    angular: string;
    /** billboard.js version the demo was built with. */
    billboard: string;
    /** Folder holding the extracted demo build, built with a relative base href. */
    demo: string;
    /** Library version of the release, `N.x.y`. */
    version: string;
}

interface PackageLock {
    packages?: Record<string, undefined | { version?: string }>;
}

type Version = [major: number, minor: number, patch: number];

const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;
const DEMO_DIR = 'demo';
const LOCK_FILE = 'package-lock.json';

/**
 * Parses a plain `major.minor.patch` version.
 *
 * @param version - The version to parse.
 * @returns The major, minor and patch numbers.
 */
export function parseVersion(version: string): Version {
    const match = VERSION_PATTERN.exec(version);

    if (!match) {
        throw new Error(`Expected a version like 17.0.0, got "${version}".`);
    }

    return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Compares two plain versions.
 *
 * @param a - The first version.
 * @param b - The second version.
 * @returns A negative number when `a` is lower, zero when equal, a positive number when higher.
 */
export function compareVersions(a: string, b: string): number {
    const [leftMajor, leftMinor, leftPatch] = parseVersion(a);
    const [rightMajor, rightMinor, rightPatch] = parseVersion(b);

    return leftMajor - rightMajor || leftMinor - rightMinor || leftPatch - rightPatch;
}

/**
 * Reads one extracted release: `<dir>/demo/` holds its demo build and `<dir>/package-lock.json` the lockfile of its tag,
 * which gives the Angular and billboard.js versions the demo was built with.
 *
 * @param dir - Folder of the release, named after its version.
 * @param version - Library version of the release.
 * @returns The release demo.
 */
export function readRelease(dir: string, version: string): ReleaseDemo {
    parseVersion(version);

    const lock = JSON.parse(readFileSync(join(dir, LOCK_FILE), 'utf8')) as PackageLock;

    return {
        angular: lockedVersion(lock, '@angular/core', version),
        billboard: lockedVersion(lock, 'billboard.js', version),
        demo: join(dir, DEMO_DIR),
        version,
    };
}

/**
 * Builds the whole site from scratch: every release at `vN/N.x.y/`, the highest release of each major also at `vN/`,
 * and the root index listing every line.
 *
 * @param releases - The released demo builds, in any order.
 * @param site - Output folder; replaced if it exists.
 * @returns The lines of the site, highest major first.
 */
export function buildSite(releases: ReleaseDemo[], site: string): SiteLine[] {
    const latest = new Map<number, ReleaseDemo>();

    for (const release of releases) {
        const [major] = parseVersion(release.version);
        const [angularMajor] = parseVersion(release.angular);

        parseVersion(release.billboard);

        if (major !== angularMajor) {
            throw new Error(`Version ${release.version} does not match Angular ${release.angular}: the major versions must be equal.`);
        }

        const current = latest.get(major);

        if (!current || compareVersions(release.version, current.version) > 0) {
            latest.set(major, release);
        }
    }

    rmSync(site, { force: true, recursive: true });
    mkdirSync(site, { recursive: true });

    for (const release of releases) {
        cpSync(release.demo, join(site, `v${parseVersion(release.version)[0]}`, release.version), { recursive: true });
    }

    const lines = [...latest].map(([major, { angular, billboard, demo, version }]): SiteLine => {
        cpSync(demo, join(site, `v${major}`), { recursive: true });

        const snapshots = releases
            .filter((release) => parseVersion(release.version)[0] === major)
            .map((release) => release.version)
            .sort((a, b) => compareVersions(b, a));

        return { angular, billboard, major, snapshots, version };
    });

    lines.sort((a, b) => b.major - a.major);
    writeFileSync(join(site, '.nojekyll'), '');
    writeFileSync(join(site, 'index.html'), renderIndex(lines));

    return lines;
}

/**
 * Command line entry: `tsx scripts/deploy-demo.ts --releases <dir> --site <dir>`.
 * Each subfolder of `--releases` is one release, named after its version, as {@link readRelease} expects.
 *
 * @param args - The command line arguments, without the node and script paths.
 * @returns A summary of the built site.
 */
export function main(args: string[]): string {
    const { values } = parseArgs({
        args,
        options: {
            releases: { type: 'string' },
            site: { type: 'string' },
        },
        strict: true,
    });

    const { releases, site } = values;

    if (!releases || !site) {
        const missing = (['releases', 'site'] as const).filter((name) => !values[name]);

        throw new Error(`Missing required options: ${missing.map((name) => `--${name}`).join(', ')}.`);
    }

    const demos = readdirSync(releases).map((version) => readRelease(join(releases, version), version));

    if (demos.length === 0) {
        throw new Error(`No releases found in ${releases}.`);
    }

    const lines = buildSite(demos, site);

    return `Built the site from ${demos.length} release(s): ${lines.map(({ major, version }) => `v${major}/ serves ${version}`).join(', ')}.`;
}

/**
 * Renders the root page that lists every release line.
 *
 * @param lines - The lines of the site, in the order to list them.
 * @returns The HTML of the root `index.html`.
 */
export function renderIndex(lines: SiteLine[]): string {
    const rows = lines.map(({ billboard, major, snapshots, version }) => {
        const line = `v${major}`;
        const [billboardMajor] = parseVersion(billboard);
        const links = snapshots.map((snapshot) => fillTemplate('snapshot', { line, version: snapshot })).join(', ');

        return fillTemplate('line', { billboard, billboardMajor: String(billboardMajor), line, major: String(major), version }, { snapshots: links });
    });

    return `${fillTemplate('index', {}, { rows: rows.join('\n') })}\n`;
}

/**
 * Fills a template from `scripts/templates/` by replacing each `{{name}}` placeholder.
 *
 * @param name - The template file name, without `.html`.
 * @param text - Placeholder values inserted as escaped text.
 * @param html - Placeholder values inserted as HTML, unescaped.
 * @returns The filled template, without its trailing newline.
 */
export function fillTemplate(name: string, text: Record<string, string>, html: Record<string, string> = {}): string {
    const template = readFileSync(join(__dirname, 'templates', `${name}.html`), 'utf8').trimEnd();

    return template.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
        if (key in html) {
            return html[key];
        }

        if (key in text) {
            return escapeHtml(text[key]);
        }

        throw new Error(`Template ${name}.html has no value for ${placeholder}.`);
    });
}

function escapeHtml(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function lockedVersion(lock: PackageLock, name: string, release: string): string {
    const version = lock.packages?.[`node_modules/${name}`]?.version;

    if (!version) {
        throw new Error(`The lockfile of ${release} has no version of ${name}.`);
    }

    return version;
}
