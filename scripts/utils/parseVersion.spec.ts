import { describe, expect, it } from 'vitest';

import { parseVersion } from './parseVersion';

const PATCH = '17.0.1';
const INVALID_VERSIONS = ['17', '17.0', 'v17.0.0', '17.0.0-rc.0', '17.0.0 '];

describe('parseVersion', () => {
    it('parses a plain version', () => {
        expect(parseVersion(PATCH)).toEqual([17, 0, 1]);
    });

    it.each(INVALID_VERSIONS)('rejects "%s"', (version) => {
        expect(() => parseVersion(version)).toThrow(`Expected a version like 17.0.0, got "${version}".`);
    });
});
