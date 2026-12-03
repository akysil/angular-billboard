/**
 * The lockfile entries of a release built with the Angular major matching its version: Angular 18.0.0 for 18.0.0, Angular 17.3.12 otherwise.
 *
 * @param version - The library version of the release.
 * @returns The lockfile `packages` entries for Angular and billboard.js 4.1.5.
 */
export function defaultPackages(version: string): Record<string, { version: string }> {
    return {
        'node_modules/@angular/core': { version: version === '18.0.0' ? '18.0.0' : '17.3.12' },
        'node_modules/billboard.js': { version: '4.1.5' },
    };
}
