import { parseVersion } from './parseVersion';

/**
 * Compares two plain versions.
 *
 * @param a - The first version.
 * @param b - The second version.
 * @returns A negative number when `a` is lower, zero when equal, a positive number when higher.
 */
export function compareVersions(a: string, b: string): number {
    const [leftMajor, leftMinor, leftPatch] = parseVersion(a);
    const [rightMajor, rightMinor, rightPatch] = parseVersion(b);

    return leftMajor - rightMajor || leftMinor - rightMinor || leftPatch - rightPatch;
}
