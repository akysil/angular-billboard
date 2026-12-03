/** A compiled fence that {@link extractSamples} has opened and not closed yet. */
export interface OpenFence {
    code: string[];
    fence: string;
    indent: number;
    language: 'html' | 'ts';
    line: number;
    path: string;
}
