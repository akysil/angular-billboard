import { major as majorOf } from 'semver';

import type { SiteLine } from '../models';

import { fillTemplate } from './fillTemplate';

export function renderIndex(lines: SiteLine[]): string {
    const rows = lines.map(({ billboard, major, version }) => {
        const billboardMajor = majorOf(billboard);

        return fillTemplate('line', { billboard, billboardMajor: String(billboardMajor), line: `v${major}`, major: String(major), version });
    });

    return `${fillTemplate('index', {}, { rows: rows.join('\n') })}\n`;
}
