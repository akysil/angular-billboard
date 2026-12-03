import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { extractSamples } from './extractSamples';

const NGC = resolve('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js');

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
