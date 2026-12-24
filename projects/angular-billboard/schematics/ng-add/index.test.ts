import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { type JsonObject, logging } from '@angular-devkit/core';
import type { Tree } from '@angular-devkit/schematics';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BILLBOARD_PACKAGE, BILLBOARD_STYLESHEET, ngAdd } from './index';
import type { Schema } from './schema';

const APP = 'chart-app';
const LIBRARY = 'chart-lib';
const APP_STYLESHEET = `projects/${APP}/src/styles.css`;
const PINNED_VERSION = '4.1.5';
const SCHEMATIC_RUNTIME = ['@angular-devkit/core', '@angular-devkit/schematics', '@schematics/angular'];
const LIBRARY_MANIFEST = fileURLToPath(new URL('../../package.json', import.meta.url));
const NOT_INJECTED = { bundleName: 'billboard', inject: false, input: BILLBOARD_STYLESHEET };
const runner = new SchematicTestRunner('angular-billboard', fileURLToPath(new URL('../collection.json', import.meta.url)));

interface Target {
    configurations?: Record<string, JsonObject>;
    options?: JsonObject;
}

interface Manifest {
    dependencies: Record<string, string>;
    peerDependencies: Record<string, string>;
}

interface Workspace {
    projects: Record<string, { architect: { build?: Target } }>;
}

async function createWorkspace(): Promise<UnitTestTree> {
    const workspace = await runner.runExternalSchematic('@schematics/angular', 'workspace', { name: 'workspace', newProjectRoot: 'projects', version: '17.3.0' });
    const app = await runner.runExternalSchematic('@schematics/angular', 'application', { name: APP, skipTests: true }, workspace);
    return runner.runExternalSchematic('@schematics/angular', 'library', { name: LIBRARY }, app);
}

function readWorkspace(tree: Tree): Workspace {
    return JSON.parse(tree.readText('angular.json')) as Workspace;
}

function readBuild(tree: Tree): Target | undefined {
    return readWorkspace(tree).projects[APP].architect.build;
}

function readDependencies(tree: Tree): Record<string, string> {
    return (JSON.parse(tree.readText('package.json')) as Manifest).dependencies;
}

/** `update` returns `undefined` to remove the target. */
function updateBuild(tree: UnitTestTree, update: (build: Target) => Target | undefined): void {
    const workspace = readWorkspace(tree);
    const { architect } = workspace.projects[APP];
    architect.build = update(architect.build!);
    tree.overwrite('angular.json', JSON.stringify(workspace));
}

/** Runs the rule itself instead of the collection entry, so the TypeScript source is what gets tested and covered. */
async function runNgAdd(tree: Tree, options: Schema): Promise<Tree> {
    const result = await runner.callRule(ngAdd(options), tree).toPromise();
    return result!;
}

describe('ng-add', () => {
    let tree: UnitTestTree;

    beforeEach(async () => {
        tree = await createWorkspace();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('adds billboard.js with the published peer dependency range', async () => {
        const manifest = JSON.parse(readFileSync(LIBRARY_MANIFEST, 'utf8')) as Manifest;
        const result = await runNgAdd(tree, { project: APP });

        expect(manifest.peerDependencies[BILLBOARD_PACKAGE]).toEqual(expect.any(String));
        expect(readDependencies(result)[BILLBOARD_PACKAGE]).toBe(manifest.peerDependencies[BILLBOARD_PACKAGE]);
    });

    it('keeps a billboard.js version the app already pins', async () => {
        const manifest = JSON.parse(tree.readText('package.json')) as Manifest;
        manifest.dependencies[BILLBOARD_PACKAGE] = PINNED_VERSION;
        tree.overwrite('package.json', JSON.stringify(manifest));

        const result = await runNgAdd(tree, { project: APP });

        expect(readDependencies(result)[BILLBOARD_PACKAGE]).toBe(PINNED_VERSION);
    });

    it('appends the billboard.js stylesheet to the application styles', async () => {
        const result = await runNgAdd(tree, { project: APP });

        expect(readBuild(result)?.options?.['styles']).toEqual([APP_STYLESHEET, BILLBOARD_STYLESHEET]);
    });

    it.each([
        { entry: BILLBOARD_STYLESHEET, name: 'a path' },
        { entry: { bundleName: 'billboard', input: BILLBOARD_STYLESHEET }, name: 'an object entry' },
    ])('keeps the styles unchanged when the stylesheet is already there as $name', async ({ entry }) => {
        updateBuild(tree, (build) => ({ ...build, options: { ...build.options, styles: [entry, APP_STYLESHEET] } }));

        const result = await runNgAdd(tree, { project: APP });

        expect(readBuild(result)?.options?.['styles']).toEqual([entry, APP_STYLESHEET]);
    });

    it('warns and keeps the styles unchanged when the stylesheet is not injected', async () => {
        const warn = vi.spyOn(logging.Logger.prototype, 'warn');
        updateBuild(tree, (build) => ({ ...build, options: { ...build.options, styles: [NOT_INJECTED] } }));

        const result = await runNgAdd(tree, { project: APP });

        expect(readBuild(result)?.options?.['styles']).toEqual([NOT_INJECTED]);
        expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(`${BILLBOARD_STYLESHEET} is in the build options of "${APP}" with "inject": false`));
    });

    it('adds the stylesheet to configurations that override the styles', async () => {
        updateBuild(tree, (build) => ({
            ...build,
            configurations: { development: {}, production: { styles: [APP_STYLESHEET] }, staging: { styles: [BILLBOARD_STYLESHEET] } },
        }));

        const result = await runNgAdd(tree, { project: APP });

        expect(readBuild(result)?.configurations).toEqual({
            development: {},
            production: { styles: [APP_STYLESHEET, BILLBOARD_STYLESHEET] },
            staging: { styles: [BILLBOARD_STYLESHEET] },
        });
    });

    it('creates the styles when the build target has no options or configurations', async () => {
        updateBuild(tree, ({ configurations: _configurations, options: _options, ...build }) => build);

        const result = await runNgAdd(tree, { project: APP });

        expect(readBuild(result)?.options).toEqual({ styles: [BILLBOARD_STYLESHEET] });
    });

    it('asks for a project when none is given', async () => {
        await expect(runNgAdd(tree, {})).rejects.toThrow('--project');
    });

    it.each([LIBRARY, 'missing'])('rejects %s because it is not an application', async (project) => {
        await expect(runNgAdd(tree, { project })).rejects.toThrow(`"${project}" is not an application`);
    });

    it('rejects an application without a build target', async () => {
        updateBuild(tree, () => undefined);

        await expect(runNgAdd(tree, { project: APP })).rejects.toThrow(`"${APP}" has no build target`);
    });
});

describe('angular-billboard package', () => {
    it.each(SCHEMATIC_RUNTIME)('depends on %s from the Angular release line, so the schematic resolves it in any install layout', (name) => {
        const manifest = JSON.parse(readFileSync(LIBRARY_MANIFEST, 'utf8')) as Manifest;

        expect(manifest.dependencies[name]).toBe(manifest.peerDependencies['@angular/core']);
    });
});
