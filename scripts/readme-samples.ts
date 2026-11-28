import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';

import ts from 'typescript';

/**
 * A code sample from a Markdown file, written to `path` when the samples are compiled.
 */
export interface Sample {
    /** The sample's source code. */
    code: string;
    /** Where the sample is written, relative to the sample project: the normalized path after the fence's language. */
    path: string;
}

interface OpenFence {
    code: string[];
    fence: string;
    indent: number;
    language: 'html' | 'ts';
    line: number;
    path: string;
}

/** A fence line: indentation, the fence itself, and the info string. */
const FENCE_PATTERN = /^( *)(`{3,}|~{3,})(.*)$/;
/** Fence languages that are compiled, with the file extension their path must have. */
const COMPILED_LANGUAGES = new Map<string, 'html' | 'ts'>([
    ['html', 'html'],
    ['ts', 'ts'],
    ['typescript', 'ts'],
]);
const NGC = resolve('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js');

/**
 * Extracts the TypeScript and HTML samples of a Markdown file.
 *
 * @remarks
 * Fences in other languages are skipped. A `ts`, `typescript` or `html` fence must name exactly one file after its language, with the
 * matching `.ts` or `.html` extension, and every HTML sample must be the `templateUrl` of a TypeScript sample, so that the compiler checks it.
 *
 * @param markdown - The Markdown source.
 * @returns The samples, in order.
 * @throws Error when a sample breaks one of the rules above, has a path outside the sample project or the same path as another sample, or
 * when a compiled fence is not closed.
 */
export function extractSamples(markdown: string): Sample[] {
    const samples: Sample[] = [];
    const paths = new Set<string>();
    let open: null | OpenFence = null;
    let skipped: null | string = null;

    for (const [index, line] of markdown.split(/\r?\n/).entries()) {
        const [, indent = '', fence = '', info = ''] = FENCE_PATTERN.exec(line) ?? [];

        if (open) {
            if (closes(open.fence, fence, info)) {
                samples.push({ code: open.code.map((codeLine) => `${codeLine}\n`).join(''), path: open.path });
                open = null;
            } else {
                open.code.push(line.slice(Math.min(open.indent, line.length - line.trimStart().length)));
            }
        } else if (skipped) {
            skipped = closes(skipped, fence, info) ? null : skipped;
        } else if (fence) {
            const [language = '', ...words] = info.trim().split(/\s+/);
            const compiled = COMPILED_LANGUAGES.get(language);

            if (compiled) {
                const path = samplePath(words, { compiled, fence, language, where: `line ${index + 1}` }, paths);

                open = { code: [], fence, indent: indent.length, language: compiled, line: index + 1, path };
            } else {
                skipped = fence;
            }
        }
    }
    if (open) {
        throw new Error(`The ${open.language} sample at line ${open.line} is not closed.`);
    }
    checkTemplates(samples);

    return samples;
}

/**
 * Writes the samples of a Markdown file to a project and compiles it with the Angular compiler, templates included.
 *
 * @param markdownFile - The Markdown file, such as `README.md`.
 * @param projectDir - Where to write the sample project. It is emptied first and must be inside the workspace, so that packages resolve.
 * @param tsconfig - The tsconfig the sample project extends.
 * @returns A summary of what compiled.
 * @throws Error with the compiler output when the compiler can't run or a sample does not compile.
 */
export function compileSamples(markdownFile: string, projectDir: string, tsconfig: string = resolve('tsconfig.json')): string {
    const samples = extractSamples(readFileSync(markdownFile, 'utf8'));

    rmSync(projectDir, { force: true, recursive: true });
    for (const { code, path } of samples) {
        mkdirSync(dirname(join(projectDir, path)), { recursive: true });
        writeFileSync(join(projectDir, path), code);
    }
    const projectConfig = join(projectDir, 'tsconfig.json');
    writeFileSync(projectConfig, JSON.stringify({ compilerOptions: { noEmit: true, types: [] }, extends: resolve(tsconfig), include: ['**/*.ts'] }));

    const result = spawnSync(process.execPath, [NGC, '-p', projectConfig], { encoding: 'utf8' });

    // When the compiler can't start, status is null and error says why.
    if (result.status !== 0) {
        const output = [result.error, result.stdout, result.stderr].filter(Boolean).join('\n');

        throw new Error(`The samples in ${markdownFile} do not compile:\n${output}`);
    }

    return `Compiled ${samples.length} samples from ${markdownFile}.`;
}

/** Throws unless every HTML sample is the `templateUrl` of a component in a TypeScript sample. */
function checkTemplates(samples: Sample[]): void {
    const templates = new Set(
        samples.filter(({ path }) => path.endsWith('.ts')).flatMap(({ code, path }) => componentTemplateUrls(code, path).map((url) => posix.join(posix.dirname(path), url))),
    );
    const unused = samples.find(({ path }) => path.endsWith('.html') && !templates.has(path));

    if (unused) {
        throw new Error(`The HTML sample ${unused.path} is not the templateUrl of a component in any TypeScript sample, so it would not be compiled.`);
    }
}

/** Whether a fence line with `fence` and `info` closes the block opened by `opening`. */
function closes(opening: string, fence: string, info: string): boolean {
    return fence.startsWith(opening) && !info.trim();
}

/** Validates the file path of a compiled fence, records it in `paths` and returns it normalized. */
function samplePath(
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

/** The string `templateUrl` of each `@Component({ ... })` class decorator in `code`. */
function componentTemplateUrls(code: string, fileName: string): string[] {
    const source = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest);

    return source.statements.filter(ts.isClassDeclaration).flatMap((declaration) =>
        (ts.getDecorators(declaration) ?? []).flatMap(({ expression }) => {
            const isComponent = ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === 'Component';
            const [metadata] = isComponent ? expression.arguments : [];

            if (!metadata || !ts.isObjectLiteralExpression(metadata)) {
                return [];
            }

            return metadata.properties.flatMap((property) =>
                ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && property.name.text === 'templateUrl' && ts.isStringLiteralLike(property.initializer)
                    ? [property.initializer.text]
                    : [],
            );
        }),
    );
}
