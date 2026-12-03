import { describe, expect, it } from 'vitest';

import { compareVersions } from './compareVersions';

const FIRST = '17.0.0';
const PATCH = '17.0.1';
const MINOR = '17.1.0';
const NEXT_LINE = '18.0.0';

describe('compareVersions', () => {
    it('orders by major, then minor, then patch', () => {
        expect(compareVersions(NEXT_LINE, MINOR)).toBeGreaterThan(0);
        expect(compareVersions(MINOR, PATCH)).toBeGreaterThan(0);
        expect(compareVersions('17.0.2', '17.0.10')).toBeLessThan(0);
        expect(compareVersions(FIRST, FIRST)).toBe(0);
    });
});
