import { parseVersion } from './parseVersion';

export function compareVersions(a: string, b: string): number {
    const [leftMajor, leftMinor, leftPatch] = parseVersion(a);
    const [rightMajor, rightMinor, rightPatch] = parseVersion(b);

    return leftMajor - rightMajor || leftMinor - rightMinor || leftPatch - rightPatch;
}
