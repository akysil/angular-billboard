import { describe, expect, it } from 'vitest';

import { formatPlan } from './formatPlan';

const MINOR = '17.1.0';
const TAG = `v${MINOR}`;

describe('formatPlan', () => {
    it('writes one key=value line per field, mode first', () => {
        expect(formatPlan({ distTag: 'latest', mode: 'release', tag: TAG, version: MINOR })).toBe(`mode=release\ndistTag=latest\ntag=${TAG}\nversion=${MINOR}`);
        expect(formatPlan({ mode: 'version' })).toBe('mode=version');
    });
});
