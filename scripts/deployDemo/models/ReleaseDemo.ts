/**
 * One released demo build, as the deploy job extracts it from a GitHub Release.
 */
export interface ReleaseDemo {
    /** Angular version the demo was built with. */
    angular: string;
    /** billboard.js version the demo was built with. */
    billboard: string;
    /** Folder holding the extracted demo build, built with a relative base href. */
    demo: string;
    /** Library version of the release, `N.x.y`. */
    version: string;
}
