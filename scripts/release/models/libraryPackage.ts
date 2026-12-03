/** The fields of the library's package.json that the release reads. */
export interface LibraryPackage {
    peerDependencies: Record<string, string>;
    version: string;
}
