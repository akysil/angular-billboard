import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Files from the repository root that the published package must contain unchanged. */
export const PACKAGE_FILES = ['LICENSE', 'README.md'];

/**
 * Checks that a built package contains the repository's README and license, with the same content.
 *
 * @remarks
 * npm always packs a package's README and LICENSE, so a file found here is in the tarball.
 *
 * @param packageDir - The built package, such as `dist/angular-billboard`.
 * @param sourceDir - The directory with the original files.
 * @returns A summary of what was checked.
 * @throws Error naming every file that is missing or differs from its original.
 */
export function checkPackageFiles(packageDir: string, sourceDir = '.'): string {
    const problems = PACKAGE_FILES.flatMap((file) => {
        const packaged = join(packageDir, file);

        if (!existsSync(packaged)) {
            return [`${packaged} is missing`];
        }

        return readFileSync(packaged).equals(readFileSync(join(sourceDir, file))) ? [] : [`${packaged} differs from ${join(sourceDir, file)}`];
    });

    if (problems.length > 0) {
        throw new Error(`The package does not contain the repository's ${PACKAGE_FILES.join(' and ')}: ${problems.join('; ')}.`);
    }

    return `${packageDir} contains ${PACKAGE_FILES.join(' and ')}.`;
}
