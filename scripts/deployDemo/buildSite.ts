import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { gt, major as majorOf, SemVer } from 'semver';

import type { ReleaseDemo, SiteLine } from './models';
import { renderIndex } from './renderIndex';

/** Replaces `site`. Serves the highest release of each major; older demos stay on their GitHub Releases. */
export function buildSite({ releases, site }: { releases: ReleaseDemo[]; site: string }): SiteLine[] {
    const latest = new Map<number, ReleaseDemo>();

    for (const release of releases) {
        const major = majorOf(release.version);
        const angularMajor = majorOf(release.angular);

        new SemVer(release.billboard);

        if (major !== angularMajor) {
            throw new Error(`Version ${release.version} does not match Angular ${release.angular}: the major versions must be equal.`);
        }

        const current = latest.get(major);

        if (!current || gt(release.version, current.version)) {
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
    writeFileSync(join(site, 'index.html'), renderIndex({ lines }));

    return lines;
}
