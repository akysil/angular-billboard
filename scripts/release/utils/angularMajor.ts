import { readLibrary } from './readLibrary';

const ANGULAR_PEER_PATTERN = /^\^(\d+)\.\d+\.\d+$/;

/**
 * Reads the Angular major version of the release line from the library's `@angular/core` peer dependency.
 *
 * @param root - The workspace root.
 * @returns The Angular major version, for example 17 for `^17.3.0`.
 */
export function angularMajor(root: string): number {
    const range = readLibrary(root).peerDependencies['@angular/core'];
    const match = range ? ANGULAR_PEER_PATTERN.exec(range) : null;

    if (!match) {
        throw new Error(`Expected an @angular/core peer dependency like ^17.3.0, got "${range}".`);
    }

    return Number(match[1]);
}
