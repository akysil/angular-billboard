import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { compareVersions, parseVersion } from '../../utils';
import type { ReleaseDemo, SiteLine } from '../models';

import { renderIndex } from './renderIndex';

/**
 * Builds the whole site from scratch: the highest release of each major at `vN/`, and the root index listing every line.
 * Older releases of a major are left out; their demos stay attached to their GitHub Releases.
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

    const lines = [...latest].map(([major, { angular, billboard, demo, version }]): SiteLine => {
        cpSync(demo, join(site, `v${major}`), { recursive: true });

        return { angular, billboard, major, version };
    });

    lines.sort((a, b) => b.major - a.major);
    writeFileSync(join(site, '.nojekyll'), '');
    writeFileSync(join(site, 'index.html'), renderIndex(lines));

    return lines;
}
