import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { buildSite } from './buildSite';
import { readRelease } from './readRelease';

/** `tsx scripts/deployDemo --releases <dir> --site <dir>`, where each subfolder of `--releases` is one release named after its version. */
export function main({ args }: { args: string[] }): string {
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

    const demos = readdirSync(releases).map((version) => readRelease({ dir: join(releases, version), version }));

    if (demos.length === 0) {
        throw new Error(`No releases found in ${releases}.`);
    }

    const lines = buildSite({ releases: demos, site });

    return `Built the site from ${demos.length} release(s): ${lines.map(({ major, version }) => `v${major}/ serves ${version}`).join(', ')}.`;
}
