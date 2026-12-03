import type { OpenFence, Sample } from '../models';

import { checkTemplates } from './checkTemplates';
import { closes } from './closes';
import { samplePath } from './samplePath';

/** A fence line: indentation, the fence itself, and the info string. */
const FENCE_PATTERN = /^( *)(`{3,}|~{3,})(.*)$/;
const COMPILED_LANGUAGES = new Map<string, 'html' | 'ts'>([
    ['html', 'html'],
    ['ts', 'ts'],
    ['typescript', 'ts'],
]);

/**
 * Fences in other languages are skipped. A `ts`, `typescript` or `html` fence must name exactly one file after its language, with the
 * matching `.ts` or `.html` extension, inside the sample project and unique.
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
