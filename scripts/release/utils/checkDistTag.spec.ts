import { describe, expect, it } from 'vitest';

import { checkDistTag } from './checkDistTag';

const FIRST = '17.0.0';
const MINOR = '17.1.0';
const NEWER = '17.2.0';
const NO_VERSION = 'none';

describe('checkDistTag', () => {
    it.each([
        [MINOR, NO_VERSION],
        [MINOR, FIRST],
        [MINOR, MINOR],
    ])('lets %s take a dist-tag at %s', (version, current) => {
        expect(checkDistTag(version, current)).toBe(`Version ${version} can take the dist-tag from ${current}.`);
    });

    it('rejects moving a dist-tag back to an older version', () => {
        expect(() => checkDistTag(MINOR, NEWER)).toThrow(`Version ${MINOR} is older than ${NEWER}, which the dist-tag already points to.`);
    });
});
