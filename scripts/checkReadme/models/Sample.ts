/**
 * A code sample from a Markdown file, written to `path` when the samples are compiled.
 */
export interface Sample {
    /** The sample's source code. */
    code: string;
    /** Where the sample is written, relative to the sample project: the normalized path after the fence's language. */
    path: string;
}
