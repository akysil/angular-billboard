import { posix } from 'node:path';

/** Validates the path of a compiled fence and adds it to `paths`. */
export function validateSamplePath({
    compiled,
    language,
    paths,
    where,
    words: [path, ...extra],
}: {
    compiled: string;
    language: string;
    paths: Set<string>;
    where: string;
    words: string[];
}): string {
    if (!path || extra.length > 0) {
        throw new Error(`The ${language} sample at ${where} needs exactly one file path after its language, like \`\`\`${language} src/app/chart.component.${compiled}.`);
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
