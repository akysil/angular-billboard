import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { isJsonObject, type JsonValue, type logging } from '@angular-devkit/core';
import { chain, type Rule, SchematicsException } from '@angular-devkit/schematics';
import { addDependency, ExistingBehavior, updateWorkspace } from '@schematics/angular/utility';

import type { Schema } from './schema';

export const BILLBOARD_PACKAGE = 'billboard.js';
export const BILLBOARD_STYLESHEET = 'node_modules/billboard.js/dist/billboard.css';

export function ngAdd(options: Schema): Rule {
    const { peerDependencies } = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8')) as { peerDependencies: Record<'billboard.js', string> };

    return chain([addDependency(BILLBOARD_PACKAGE, peerDependencies[BILLBOARD_PACKAGE], { existing: ExistingBehavior.Skip }), addStylesheet(options)]);
}

function addStylesheet({ project: projectName }: Schema): Rule {
    return (_tree, { logger }) =>
        updateWorkspace((workspace) => {
            if (!projectName) {
                throw new SchematicsException('Choose the application to set up with --project.');
            }
            const project = workspace.projects.get(projectName);
            if (project?.extensions['projectType'] !== 'application') {
                throw new SchematicsException(`"${projectName}" is not an application in this workspace.`);
            }
            const build = project.targets.get('build');
            if (!build) {
                throw new SchematicsException(`"${projectName}" has no build target.`);
            }
            build.options ??= {};
            appendStylesheet(build.options, `the build options of "${projectName}"`, logger);
            // A configuration's own `styles` replaces the target's, so it needs the stylesheet too.
            for (const [name, configuration] of Object.entries(build.configurations ?? {})) {
                if (Array.isArray(configuration?.['styles'])) {
                    appendStylesheet(configuration, `the "${name}" build configuration of "${projectName}"`, logger);
                }
            }
        });
}

function appendStylesheet(options: Record<string, JsonValue | undefined>, location: string, logger: logging.LoggerApi): void {
    const { styles } = options;
    const entries = Array.isArray(styles) ? styles : [];
    const existing = entries.find((entry) => (isJsonObject(entry) ? entry['input'] : entry) === BILLBOARD_STYLESHEET);
    if (existing === undefined) {
        options['styles'] = [...entries, BILLBOARD_STYLESHEET];
    } else if (isJsonObject(existing) && existing['inject'] === false) {
        logger.warn(
            `${BILLBOARD_STYLESHEET} is in ${location} with "inject": false, so Angular leaves it out of the page. Load that bundle yourself or remove "inject": false.`,
        );
    }
}
