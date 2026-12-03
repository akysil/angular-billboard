/**
 * One major version line of the site: the demo of its newest release, served at `vN/`.
 */
export interface SiteLine {
    /** Angular version the served demo was built with. */
    angular: string;
    /** billboard.js version the served demo was built with. */
    billboard: string;
    /** Major version of the line. */
    major: number;
    /** Library version served at the line folder. */
    version: string;
}
