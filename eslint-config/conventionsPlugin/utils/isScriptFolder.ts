import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

import type { Rule } from 'eslint';

import { SHARED_FOLDERS } from './SHARED_FOLDERS';

/** Whether `source`, imported by the linted file, is a script folder or its index.ts. */
export function isScriptFolder(context: Rule.RuleContext, source: string): boolean {
    if (!source.startsWith('.')) {
        return false;
    }

    const [top] = path.relative(context.cwd, context.filename).split(path.sep);
    const target = path.resolve(path.dirname(context.filename), source.replace(/\/index(\.ts)?$/, ''));
    const [name = '', ...rest] = path.relative(path.join(context.cwd, top), target).split(path.sep);

    return rest.length === 0 && !name.startsWith('..') && !SHARED_FOLDERS.has(name) && existsSync(target) && statSync(target).isDirectory();
}
