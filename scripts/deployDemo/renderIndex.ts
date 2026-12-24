import { major as majorOf } from 'semver';

import { fillTemplate } from './helpers';
import type { SiteLine } from './models';

export function renderIndex({ lines }: { lines: SiteLine[] }): string {
    const rows = lines.map(({ billboard, major, version }) => {
        const billboardMajor = majorOf(billboard);

        return fillTemplate({ name: 'line', view: { billboard, billboardMajor: String(billboardMajor), line: `v${major}`, major: String(major), version } });
    });

    return `${fillTemplate({ name: 'index', view: { rows: rows.join('\n') } })}\n`;
}
