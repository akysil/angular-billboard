import { describe, expect, it } from 'vitest';

import { ANGULAR_MAJOR } from '../testing';

import { distTag } from './distTag';

const MAIN = 'main';
const LINE_BRANCH = `v${ANGULAR_MAJOR}.x`;
const OTHER_BRANCHES = ['feature', `v${ANGULAR_MAJOR + 1}.x`, `v${ANGULAR_MAJOR}.x-beta`, `${ANGULAR_MAJOR}.x`];

describe('distTag', () => {
    it('publishes from main under latest', () => {
        expect(distTag(MAIN, ANGULAR_MAJOR)).toBe('latest');
    });

    it('publishes from the maintenance branch of the line under ngN', () => {
        expect(distTag(LINE_BRANCH, ANGULAR_MAJOR)).toBe(`ng${ANGULAR_MAJOR}`);
    });

    it.each(OTHER_BRANCHES)('rejects the branch %s', (branch) => {
        expect(() => distTag(branch, ANGULAR_MAJOR)).toThrow(`Expected branch ${MAIN} or ${LINE_BRANCH} for the Angular ${ANGULAR_MAJOR} line, got "${branch}".`);
    });
});
