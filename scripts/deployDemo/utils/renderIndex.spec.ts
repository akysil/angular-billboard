import { describe, expect, it } from 'vitest';

import { renderIndex } from './renderIndex';

const FIRST = '17.0.0';
const LINE = 'v17';
const LINE_MAJOR = 17;
const BILLBOARD_MAJOR = 4;
const UNSAFE_VERSION = '<b>"&"</b>';
const ESCAPED_VERSION = '&lt;b&gt;&quot;&amp;&quot;&lt;/b&gt;';
const SITE_LINE = { angular: '17.3.12', billboard: '4.1.5', major: LINE_MAJOR, version: FIRST };

describe('renderIndex', () => {
    it('lists each line with its install command', () => {
        const index = renderIndex([SITE_LINE]);

        expect(index).toContain(`<td>${LINE_MAJOR}</td>`);
        expect(index).toContain(`<a href="${LINE}/">${FIRST}</a>`);
        expect(index).toContain(`<code>npm install angular-billboard@${LINE_MAJOR} billboard.js@${BILLBOARD_MAJOR}</code>`);
    });

    it('escapes the versions it lists', () => {
        expect(renderIndex([{ ...SITE_LINE, version: UNSAFE_VERSION }])).toContain(ESCAPED_VERSION);
    });

    it('renders an empty table without lines', () => {
        expect(renderIndex([])).toContain('<tbody>\n\n        </tbody>');
    });
});
