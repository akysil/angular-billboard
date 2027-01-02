import { minVersion } from 'semver';

import { readLibrary } from './readLibrary';

export function getAngularMajor({ root }: { root: string }): number {
    const range = readLibrary({ root }).peerDependencies['@angular/core'];
    const minimum = range ? minVersion(range) : null;

    if (!minimum) {
        throw new Error(`Expected an @angular/core peer dependency like ^17.3.0, got "${range}".`);
    }

    return minimum.major;
}
