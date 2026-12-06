import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

import type { Sample } from '../models';

import { checkTemplates } from './checkTemplates';
import { samplePath } from './samplePath';

const COMPILED_LANGUAGES = new Map<string, 'html' | 'ts'>([
    ['html', 'html'],
    ['ts', 'ts'],
    ['typescript', 'ts'],
]);

/**
 * Code blocks in other languages are skipped. A `ts`, `typescript` or `html` block must name exactly one file after its language, with the
 * matching `.ts` or `.html` extension, inside the sample project and unique.
 */
export function extractSamples(markdown: string): Sample[] {
    const samples: Sample[] = [];
    const paths = new Set<string>();

    visit(fromMarkdown(markdown), 'code', ({ lang, meta, position, value }) => {
        const compiled = COMPILED_LANGUAGES.get(lang ?? '');

        if (compiled) {
            const words = meta?.trim().split(/\s+/) ?? [];
            const path = samplePath(words, { compiled, language: lang ?? '', where: `line ${position?.start.line}` }, paths);

            samples.push({ code: `${value}\n`, path });
        }
    });
    checkTemplates(samples);

    return samples;
}
