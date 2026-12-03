import { parseVersion } from '../../utils';
import type { SiteLine } from '../models';

import { fillTemplate } from './fillTemplate';

/**
 * Renders the root page that lists every release line.
 *
 * @param lines - The lines of the site, in the order to list them.
 * @returns The HTML of the root `index.html`.
 */
export function renderIndex(lines: SiteLine[]): string {
    const rows = lines.map(({ billboard, major, version }) => {
        const [billboardMajor] = parseVersion(billboard);

        return fillTemplate('line', { billboard, billboardMajor: String(billboardMajor), line: `v${major}`, major: String(major), version });
    });

    return `${fillTemplate('index', {}, { rows: rows.join('\n') })}\n`;
}
