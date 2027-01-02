import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

import { checkTemplates } from './checkTemplates';
import { validateSamplePath } from './helpers';
import { Sample } from './models';

const COMPILED_LANGUAGES = new Map<string, 'html' | 'ts'>([
    ['html', 'html'],
    ['ts', 'ts'],
    ['typescript', 'ts'],
]);

/**
 * Code blocks in other languages are skipped. A `ts`, `typescript` or `html` block must name exactly one file after its language, with the
 * matching `.ts` or `.html` extension, inside the sample project and unique.
 */
export function extractSamples({ markdown }: { markdown: string }): Sample[] {
    const samples: Sample[] = [];
    const paths = new Set<string>();

    visit(fromMarkdown(markdown), 'code', ({ lang, meta, position, value }) => {
        const compiled = COMPILED_LANGUAGES.get(lang ?? '');

        if (compiled) {
            const words = meta?.trim().split(/\s+/) ?? [];
            const path = validateSamplePath({ compiled, language: lang ?? '', paths, where: `line ${position?.start.line}`, words });

            samples.push({ code: `${value}\n`, path });
        }
    });
    checkTemplates({ samples });

    return samples;
}
