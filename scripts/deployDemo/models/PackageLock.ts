export interface PackageLock {
    packages?: Record<string, undefined | { version?: string }>;
}
