import { isJsonObject, type JsonValue } from '@angular-devkit/core';
import { chain, type Rule, SchematicsException } from '@angular-devkit/schematics';
import { addDependency, ExistingBehavior, updateWorkspace } from '@schematics/angular/utility';

import type { Schema } from './schema';

export const BILLBOARD_PACKAGE = 'billboard.js';
export const BILLBOARD_VERSION = '^4.0.0';
export const BILLBOARD_STYLESHEET = 'node_modules/billboard.js/dist/billboard.css';

/** Adds billboard.js to the workspace dependencies and its stylesheet to the application's global styles. */
export function ngAdd(options: Schema): Rule {
    return chain([addDependency(BILLBOARD_PACKAGE, BILLBOARD_VERSION, { existing: ExistingBehavior.Skip }), addStylesheet(options)]);
}

function addStylesheet({ project: projectName }: Schema): Rule {
    return updateWorkspace((workspace) => {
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
        appendStylesheet(build.options);
        // A configuration's own `styles` replaces the target's, so it needs the stylesheet too.
        for (const configuration of Object.values(build.configurations ?? {})) {
            if (Array.isArray(configuration?.['styles'])) {
                appendStylesheet(configuration);
            }
        }
    });
}

/** Appends the billboard.js stylesheet to `options.styles`, unless it is already listed as a path or an `{ input }` entry. */
function appendStylesheet(options: Record<string, JsonValue | undefined>): void {
    const { styles } = options;
    const entries = Array.isArray(styles) ? styles : [];
    if (!entries.some((entry) => (isJsonObject(entry) ? entry['input'] : entry) === BILLBOARD_STYLESHEET)) {
        options['styles'] = [...entries, BILLBOARD_STYLESHEET];
    }
}
