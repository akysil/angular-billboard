import { describe, expect, it } from 'vitest';

import { fillTemplate } from './fillTemplate';

const LINE = 'v17';
const UNSAFE_VERSION = '<b>"&"</b>';
const ESCAPED_VERSION = '&lt;b&gt;&quot;&amp;&quot;&lt;/b&gt;';
const LINE_VALUES = { billboard: '4.1.5', billboardMajor: '4', line: LINE, major: '17', version: '17.0.0' };
const RAW_HTML = '<i>x</i>';

describe('fillTemplate', () => {
    it('escapes text values', () => {
        expect(fillTemplate('line', { ...LINE_VALUES, version: UNSAFE_VERSION })).toContain(`<a href="${LINE}/">${ESCAPED_VERSION}</a>`);
    });

    it('inserts HTML values as they are', () => {
        expect(fillTemplate('index', {}, { rows: RAW_HTML })).toContain(RAW_HTML);
    });

    it('rejects a placeholder without a value', () => {
        expect(() => fillTemplate('index', {})).toThrow('Template index.html has no value for {{rows}}.');
    });
});
