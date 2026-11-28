import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

/**
 * What a line folder `vN/` serves, stored in `vN/demo.json`.
 */
export interface LineInfo {
    /** Angular version the demo was built with. */
    angular: string;
    /** billboard.js version the demo was built with. */
    billboard: string;
    /** Library version served at the line folder. */
    version: string;
}

/**
 * Input of {@link deployDemo}.
 */
export interface DeployOptions {
    /** Angular version the demo was built with. */
    angular: string;
    /** billboard.js version the demo was built with. */
    billboard: string;
    /** Build output with the base href of the line folder, `vN/`. */
    latest: string;
    /** Checkout of the published site, updated in place. */
    site: string;
    /** Build output with the base href of the snapshot folder, `vN/N.x.y/`. */
    snapshot: string;
    /** Library version being deployed, `N.x.y`. */
    version: string;
}

type Version = [major: number, minor: number, patch: number];

const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;
const LINE_PATTERN = /^v(\d+)$/;
const INFO_FILE = 'demo.json';
const OPTION_NAMES = ['latest', 'site', 'snapshot', 'version'] as const;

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
 * Publishes one demo build into the site: `vN/N.x.y/` always, and `vN/` unless that line already serves a newer version.
 * Folders of other lines and other snapshots are left untouched. The root index is regenerated afterwards.
 *
 * @param options - What to deploy and where.
 * @returns Whether the line folder `vN/` now serves this version.
 */
export function deployDemo(options: DeployOptions): { latestUpdated: boolean } {
    const [major] = parseVersion(options.version);
    const [angularMajor] = parseVersion(options.angular);

    parseVersion(options.billboard);

    if (major !== angularMajor) {
        throw new Error(`Version ${options.version} does not match Angular ${options.angular}: the major versions must be equal.`);
    }

    const lineDir = join(options.site, `v${major}`);
    const snapshotDir = join(lineDir, options.version);

    rmSync(snapshotDir, { force: true, recursive: true });
    mkdirSync(snapshotDir, { recursive: true });
    cpSync(options.snapshot, snapshotDir, { recursive: true });

    const current = readLineInfo(lineDir);
    const latestUpdated = !current || compareVersions(options.version, current.version) >= 0;

    if (latestUpdated) {
        for (const entry of readdirSync(lineDir)) {
            if (!VERSION_PATTERN.test(entry)) {
                rmSync(join(lineDir, entry), { force: true, recursive: true });
            }
        }

        cpSync(options.latest, lineDir, { recursive: true });

        const info: LineInfo = { angular: options.angular, billboard: options.billboard, version: options.version };

        writeFileSync(join(lineDir, INFO_FILE), `${JSON.stringify(info, null, 4)}\n`);
    }

    writeFileSync(join(options.site, '.nojekyll'), '');
    writeFileSync(join(options.site, 'index.html'), renderIndex(options.site));

    return { latestUpdated };
}

/**
 * Command line entry: `tsx scripts/deploy-demo.ts --version 17.0.0 --latest <dir> --snapshot <dir> --site <dir>`.
 * `--angular` and `--billboard` default to the versions installed in `node_modules` of the current folder.
 *
 * @param args - The command line arguments, without the node and script paths.
 * @returns A summary of what was deployed.
 */
export function main(args: string[]): string {
    const { values } = parseArgs({
        args,
        options: {
            angular: { type: 'string' },
            billboard: { type: 'string' },
            latest: { type: 'string' },
            site: { type: 'string' },
            snapshot: { type: 'string' },
            version: { type: 'string' },
        },
        strict: true,
    });

    const { angular, billboard, latest, site, snapshot, version } = values;

    if (!latest || !site || !snapshot || !version) {
        const missing = OPTION_NAMES.filter((name) => !values[name]);

        throw new Error(`Missing required options: ${missing.map((name) => `--${name}`).join(', ')}.`);
    }

    const options: DeployOptions = {
        angular: angular ?? installedVersion('@angular/core'),
        billboard: billboard ?? installedVersion('billboard.js'),
        latest,
        site,
        snapshot,
        version,
    };
    const { latestUpdated } = deployDemo(options);
    const [major] = parseVersion(options.version);

    return latestUpdated
        ? `Deployed ${options.version} to v${major}/ and v${major}/${options.version}/.`
        : `Deployed ${options.version} to v${major}/${options.version}/ only: v${major}/ already serves a newer version.`;
}

/**
 * Renders the root page that lists every release line found in the site.
 *
 * @param site - Checkout of the published site.
 * @returns The HTML of the root `index.html`.
 */
export function renderIndex(site: string): string {
    const lines = readdirSync(site, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && LINE_PATTERN.test(entry.name))
        .map((entry) => {
            const dir = join(site, entry.name);

            return { dir, info: readLineInfo(dir), major: Number(entry.name.slice(1)), name: entry.name };
        })
        .filter((line): line is typeof line & { info: LineInfo } => line.info !== undefined)
        .sort((a, b) => b.major - a.major);

    const rows = lines.map(({ dir, info, major, name }) => {
        const [billboardMajor] = parseVersion(info.billboard);
        const snapshots = readdirSync(dir)
            .filter((entry) => VERSION_PATTERN.test(entry))
            .sort((a, b) => compareVersions(b, a))
            .map((version) => fillTemplate('snapshot', { line: name, version }))
            .join(', ');

        return fillTemplate(
            'line',
            { billboard: info.billboard, billboardMajor: String(billboardMajor), line: name, major: String(major), version: info.version },
            { snapshots },
        );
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

function installedVersion(name: string): string {
    const { version } = JSON.parse(readFileSync(join('node_modules', name, 'package.json'), 'utf8')) as { version: string };

    return version;
}

function readLineInfo(lineDir: string): LineInfo | undefined {
    const file = join(lineDir, INFO_FILE);

    return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as LineInfo) : undefined;
}
