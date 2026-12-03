import { posix } from 'node:path';

/**
 * Validates the file path of a compiled fence and records it.
 *
 * @param words - The words of the info string after the language.
 * @param fenceInfo - The fence's extension, fence, language and location, for the error messages.
 * @param paths - The normalized paths of the samples so far; the new path is added.
 * @returns The normalized path.
 */
export function samplePath(
    [path, ...extra]: string[],
    { compiled, fence, language, where }: { compiled: string; fence: string; language: string; where: string },
    paths: Set<string>,
): string {
    if (!path || extra.length > 0) {
        throw new Error(`The ${language} sample at ${where} needs exactly one file path after its language, like ${fence}${language} src/app/chart.component.${compiled}.`);
    }
    if (path.includes('\\')) {
        throw new Error(`Sample path ${path} at ${where} must use forward slashes.`);
    }
    const normalized = posix.normalize(path);
    if (posix.isAbsolute(normalized) || normalized.split('/').includes('..')) {
        throw new Error(`Sample path ${path} at ${where} must stay inside the sample project.`);
    }
    if (posix.extname(normalized) !== `.${compiled}`) {
        throw new Error(`The ${language} sample at ${where} must use a .${compiled} file path, got ${path}.`);
    }
    if (paths.has(normalized)) {
        throw new Error(`Two samples use the file path ${normalized}.`);
    }
    paths.add(normalized);

    return normalized;
}
