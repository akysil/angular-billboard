import { readLibrary } from './readLibrary';

const ANGULAR_PEER_PATTERN = /^\^(\d+)\.\d+\.\d+$/;

export function angularMajor(root: string): number {
    const range = readLibrary(root).peerDependencies['@angular/core'];
    const match = range ? ANGULAR_PEER_PATTERN.exec(range) : null;

    if (!match) {
        throw new Error(`Expected an @angular/core peer dependency like ^17.3.0, got "${range}".`);
    }

    return Number(match[1]);
}
