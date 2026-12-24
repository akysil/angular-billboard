import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { CONSTANTS } from './CONSTANTS';

const { PACKAGE_FILES } = CONSTANTS;

/** npm always packs a package's README and LICENSE, so checking the built folder checks the tarball. */
export function main({ packageDir, sourceDir = '.' }: { packageDir: string; sourceDir?: string }): string {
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
