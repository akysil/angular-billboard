/** The part of a `package-lock.json` that gives the locked version of each package. */
export interface PackageLock {
    packages?: Record<string, undefined | { version?: string }>;
}
