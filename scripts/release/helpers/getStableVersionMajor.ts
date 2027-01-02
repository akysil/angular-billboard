import { parse } from 'semver';

export function getStableVersionMajor({ version }: { version: string }): number {
    const parsed = parse(version);
    if (parsed?.version !== version || parsed.prerelease.length > 0) {
        throw new Error(`Version ${version} is not a stable version like 20.0.1; releases publish only those.`);
    }

    return parsed.major;
}
