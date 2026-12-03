import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { alignVersion, angularMajor, checkDistTag, distTag, formatPlan, main, planRelease, planTag } from './release-line';

const ANGULAR_MAJOR = 17;
const ANGULAR_PEER = `^${ANGULAR_MAJOR}.3.0`;
const BILLBOARD_PEER = '^4.0.0';

const LEGACY = '0.1.6';
const LEGACY_BUMPED = '0.2.0';
const FIRST = `${ANGULAR_MAJOR}.0.0`;
const MINOR = `${ANGULAR_MAJOR}.1.0`;
const AHEAD = `${ANGULAR_MAJOR + 1}.0.0`;
const TAG = `v${MINOR}`;

const MAIN = 'main';
const LATEST = 'latest';
const LINE_BRANCH = `v${ANGULAR_MAJOR}.x`;
const LINE_TAG = `ng${ANGULAR_MAJOR}`;
const OTHER_BRANCHES = ['feature', `v${ANGULAR_MAJOR + 1}.x`, `v${ANGULAR_MAJOR}.x-beta`, `${ANGULAR_MAJOR}.x`];
const RELEASE_OUTPUT = `mode=release\ndistTag=${LATEST}\ntag=${TAG}\nversion=${MINOR}`;
const PUBLISH_OUTPUT = `mode=publish\ndistTag=${LATEST}\ntag=${TAG}\nversion=${MINOR}`;
const OTHER_TAG = `v${ANGULAR_MAJOR}.2.0`;
const NEWER = `${ANGULAR_MAJOR}.2.0`;
const NO_VERSION = 'none';
const LIBRARY_SOURCE = 'index.ts';

const PACKAGE_NAME = 'angular-billboard';
const LIBRARY_DIR = join('projects', PACKAGE_NAME);
const PACKAGE_FILE = join(LIBRARY_DIR, 'package.json');
const CHANGELOG_FILE = join(LIBRARY_DIR, 'CHANGELOG.md');
const CHANGESET_DIR = '.changeset';
const CHANGESET_README = 'README.md';
const CHANGESET = 'brave-lions-sing.md';

const PEERS = { '@angular/core': ANGULAR_PEER, 'billboard.js': BILLBOARD_PEER };
const NEXT_PEERS = { ...PEERS, '@angular/core': `^${ANGULAR_MAJOR + 1}.0.0` };
const INVALID_PEERS: Record<string, string>[] = [{}, { '@angular/core': '>=17.0.0' }];
const CHANGELOG_TITLE = '# Changelog\n\n';
const CHANGES = '### Minor Changes\n\n- Add a feature\n';
const OLDER_ENTRY = `## ${LEGACY}\n\n- Older change\n`;

const TSX = resolve('node_modules/.bin/tsx');
const SCRIPT = resolve('scripts/release.ts');

/** Writes the library package.json of `root` with the given version and peer dependencies. */
function writeLibrary(root: string, version: string, peerDependencies: Record<string, string> = PEERS): void {
    writeFileSync(join(root, PACKAGE_FILE), `${JSON.stringify({ name: PACKAGE_NAME, peerDependencies, version }, null, 4)}\n`);
}

/** Runs git in `root` and throws when git fails. */
function git(root: string, ...args: string[]): void {
    const result = spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { cwd: root, encoding: 'utf8' });

    if (result.status !== 0) {
        throw new Error(result.stderr);
    }
}

/** Writes the library package.json of `root` and commits it. */
function commitLibrary(root: string, version: string, peerDependencies: Record<string, string> = PEERS): void {
    writeLibrary(root, version, peerDependencies);
    git(root, 'add', '--all');
    git(root, 'commit', '--quiet', '--message', version);
}

/** Reads a file of `root`. */
function read(root: string, path: string): string {
    return readFileSync(join(root, path), 'utf8');
}

describe('release line', () => {
    let root: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'release-line-'));
        mkdirSync(join(root, LIBRARY_DIR), { recursive: true });
        mkdirSync(join(root, CHANGESET_DIR));
        writeFileSync(join(root, CHANGESET_DIR, CHANGESET_README), '# Changesets\n');
        git(root, 'init', '--quiet');
        git(root, 'commit', '--quiet', '--allow-empty', '--message', 'init');
    });

    afterEach(() => {
        rmSync(root, { force: true, recursive: true });
    });

    describe('angularMajor', () => {
        it('reads the major version of the @angular/core peer dependency', () => {
            writeLibrary(root, MINOR);

            expect(angularMajor(root)).toBe(ANGULAR_MAJOR);
        });

        it.each(INVALID_PEERS)('rejects the peer dependencies %j', (peerDependencies) => {
            writeLibrary(root, MINOR, peerDependencies);

            expect(() => angularMajor(root)).toThrow(`Expected an @angular/core peer dependency like ^17.3.0, got "${peerDependencies['@angular/core']}".`);
        });
    });

    describe('alignVersion', () => {
        it('moves a version below the Angular major to N.0.0, in package.json and the changelog', () => {
            writeLibrary(root, LEGACY_BUMPED);
            writeFileSync(join(root, CHANGELOG_FILE), `${CHANGELOG_TITLE}## ${LEGACY_BUMPED}\n\n${CHANGES}\n${OLDER_ENTRY}`);

            expect(alignVersion(root)).toBe(`Version ${LEGACY_BUMPED} aligned to ${FIRST} for Angular ${ANGULAR_MAJOR}.`);
            expect(JSON.parse(read(root, PACKAGE_FILE))).toEqual({ name: PACKAGE_NAME, peerDependencies: PEERS, version: FIRST });
            expect(read(root, PACKAGE_FILE)).toMatch(/^\{\n {4}"name"[^]*\}\n$/);
            expect(read(root, CHANGELOG_FILE)).toBe(`${CHANGELOG_TITLE}## ${FIRST}\n\n${CHANGES}\n${OLDER_ENTRY}`);
        });

        it('keeps a version that matches the Angular major', () => {
            writeLibrary(root, MINOR);

            const before = read(root, PACKAGE_FILE);

            expect(alignVersion(root)).toBe(`Version ${MINOR} matches Angular ${ANGULAR_MAJOR}.`);
            expect(read(root, PACKAGE_FILE)).toBe(before);
        });

        it('rejects a version ahead of the Angular major', () => {
            writeLibrary(root, AHEAD);

            expect(() => alignVersion(root)).toThrow(
                `Version ${AHEAD} is ahead of Angular ${ANGULAR_MAJOR}: the major version follows Angular, so use a minor or patch changeset instead.`,
            );
        });

        it('rejects a changelog without a heading for the version, without changing package.json', () => {
            writeLibrary(root, LEGACY_BUMPED);
            writeFileSync(join(root, CHANGELOG_FILE), `${CHANGELOG_TITLE}${OLDER_ENTRY}`);

            expect(() => alignVersion(root)).toThrow(`${CHANGELOG_FILE} has no "## ${LEGACY_BUMPED}" heading.`);
            expect(JSON.parse(read(root, PACKAGE_FILE))).toMatchObject({ version: LEGACY_BUMPED });
        });
    });

    describe('distTag', () => {
        it('publishes from main under latest', () => {
            expect(distTag(MAIN, ANGULAR_MAJOR)).toBe(LATEST);
        });

        it('publishes from the maintenance branch of the line under ngN', () => {
            expect(distTag(LINE_BRANCH, ANGULAR_MAJOR)).toBe(LINE_TAG);
        });

        it.each(OTHER_BRANCHES)('rejects the branch %s', (branch) => {
            expect(() => distTag(branch, ANGULAR_MAJOR)).toThrow(`Expected branch ${MAIN} or ${LINE_BRANCH} for the Angular ${ANGULAR_MAJOR} line, got "${branch}".`);
        });
    });

    describe('planRelease', () => {
        it('versions while changesets are pending', () => {
            writeLibrary(root, MINOR);
            writeFileSync(join(root, CHANGESET_DIR, CHANGESET), '');

            expect(planRelease(root, MAIN)).toEqual({ mode: 'version' });
        });

        it('releases an untagged version of the line under the dist-tag of the branch', () => {
            writeLibrary(root, MINOR);

            expect(planRelease(root, MAIN)).toEqual({ distTag: LATEST, mode: 'release', tag: TAG, version: MINOR });
            expect(planRelease(root, LINE_BRANCH)).toEqual({ distTag: LINE_TAG, mode: 'release', tag: TAG, version: MINOR });
        });

        it('rejects a branch outside the line, even while changesets are pending', () => {
            writeLibrary(root, MINOR);
            writeFileSync(join(root, CHANGESET_DIR, CHANGESET), '');

            expect(() => planRelease(root, OTHER_BRANCHES[0])).toThrow(`got "${OTHER_BRANCHES[0]}"`);
        });

        it('does nothing when the version is already tagged', () => {
            writeLibrary(root, MINOR);
            git(root, 'tag', TAG);

            expect(planRelease(root, MAIN)).toEqual({ mode: 'none', reason: `Version ${MINOR} is already tagged ${TAG}.` });
        });

        it('does nothing for a version outside the line', () => {
            writeLibrary(root, LEGACY);

            expect(planRelease(root, MAIN)).toEqual({ mode: 'none', reason: `Version ${LEGACY} does not belong to the Angular ${ANGULAR_MAJOR} line yet.` });
        });

        it('fails when git cannot check the tag', () => {
            writeLibrary(root, MINOR);
            rmSync(join(root, '.git'), { force: true, recursive: true });

            expect(() => planRelease(root, MAIN)).toThrow(`Could not check git tag ${TAG}: `);
        });
    });

    describe('planTag', () => {
        it('publishes an existing tag of the line under the dist-tag of the branch', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);

            expect(planTag(root, MAIN, TAG)).toEqual({ distTag: LATEST, mode: 'publish', tag: TAG, version: MINOR });
            expect(planTag(root, LINE_BRANCH, TAG)).toEqual({ distTag: LINE_TAG, mode: 'publish', tag: TAG, version: MINOR });
        });

        it('rejects a branch outside the line', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);

            expect(() => planTag(root, OTHER_BRANCHES[0], TAG)).toThrow(`got "${OTHER_BRANCHES[0]}"`);
        });

        it('rejects a tag that does not exist', () => {
            commitLibrary(root, MINOR);

            expect(() => planTag(root, MAIN, TAG)).toThrow(`Tag ${TAG} does not exist.`);
        });

        it('rejects a tag that is not on the branch', () => {
            commitLibrary(root, LEGACY);
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);
            git(root, 'reset', '--quiet', '--hard', 'HEAD~1');
            writeLibrary(root, MINOR);

            expect(() => planTag(root, MAIN, TAG)).toThrow(`Tag ${TAG} is not on branch ${MAIN}.`);
        });

        it('rejects a tag that holds another version', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', OTHER_TAG);

            expect(() => planTag(root, MAIN, OTHER_TAG)).toThrow(`Tag ${OTHER_TAG} holds version ${MINOR}.`);
        });

        it('rejects a tag of an older line', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);
            commitLibrary(root, AHEAD, NEXT_PEERS);

            expect(() => planTag(root, MAIN, TAG)).toThrow(`Version ${MINOR} does not belong to the Angular ${ANGULAR_MAJOR + 1} line on branch ${MAIN}.`);
        });

        it('rejects a tag when the library changed on the branch since', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);
            writeFileSync(join(root, LIBRARY_DIR, LIBRARY_SOURCE), '');
            git(root, 'add', '--all');
            git(root, 'commit', '--quiet', '--message', LIBRARY_SOURCE);

            expect(() => planTag(root, MAIN, TAG)).toThrow(`The library changed on branch ${MAIN} since ${TAG}.`);
        });

        it('fails when the tag has no library package.json', () => {
            git(root, 'tag', TAG);
            writeLibrary(root, MINOR);

            expect(() => planTag(root, MAIN, TAG)).toThrow(`git show ${TAG}:projects/${PACKAGE_NAME}/package.json failed: `);
        });
    });

    describe('checkDistTag', () => {
        it.each([
            [MINOR, NO_VERSION],
            [MINOR, FIRST],
            [MINOR, MINOR],
        ])('lets %s take a dist-tag at %s', (version, current) => {
            expect(checkDistTag(version, current)).toBe(`Version ${version} can take the dist-tag from ${current}.`);
        });

        it('rejects moving a dist-tag back to an older version', () => {
            expect(() => checkDistTag(MINOR, NEWER)).toThrow(`Version ${MINOR} is older than ${NEWER}, which the dist-tag already points to.`);
        });
    });

    describe('formatPlan', () => {
        it('writes one key=value line per field, mode first', () => {
            expect(formatPlan({ distTag: LATEST, mode: 'release', tag: TAG, version: MINOR })).toBe(RELEASE_OUTPUT);
            expect(formatPlan({ mode: 'version' })).toBe('mode=version');
        });
    });

    describe('main', () => {
        it('aligns the version', () => {
            writeLibrary(root, MINOR);

            expect(main(['align'], root)).toBe(`Version ${MINOR} matches Angular ${ANGULAR_MAJOR}.`);
        });

        it('prints the plan for a branch', () => {
            writeLibrary(root, MINOR);

            expect(main(['plan', MAIN], root)).toBe(RELEASE_OUTPUT);
        });

        it('prints the plan for an existing tag', () => {
            commitLibrary(root, MINOR);
            git(root, 'tag', TAG);

            expect(main(['plan-tag', MAIN, TAG], root)).toBe(PUBLISH_OUTPUT);
        });

        it('checks a dist-tag', () => {
            expect(main(['check-dist-tag', MINOR, NO_VERSION], root)).toBe(`Version ${MINOR} can take the dist-tag from ${NO_VERSION}.`);
        });

        it('uses the current folder by default', () => {
            expect(main(['plan', MAIN])).toMatch(/^mode=/);
        });

        it('rejects missing arguments', () => {
            expect(() => main(['plan'], root)).toThrow('Expected plan BRANCH.');
            expect(() => main(['plan-tag', MAIN], root)).toThrow('Expected plan-tag BRANCH TAG.');
        });

        it('rejects a missing or unknown command', () => {
            expect(() => main([], root)).toThrow('Expected a command, align, check-dist-tag, plan, plan-tag, got "".');
            expect(() => main(['publish'], root)).toThrow('Expected a command, align, check-dist-tag, plan, plan-tag, got "publish".');
        });

        it('rejects extra arguments', () => {
            expect(() => main(['plan', MAIN, '--force'], root)).toThrow('Unexpected arguments: --force.');
            expect(() => main(['align', MAIN], root)).toThrow(`Unexpected arguments: ${MAIN}.`);
        });
    });

    describe('release command', () => {
        it('prints the plan', () => {
            writeLibrary(root, MINOR);

            const result = spawnSync(TSX, [SCRIPT, 'plan', MAIN], { cwd: root, encoding: 'utf8' });

            expect(result.status).toBe(0);
            expect(result.stdout).toBe(`${RELEASE_OUTPUT}\n`);
        });

        it('exits with an error message on invalid input', () => {
            const result = spawnSync(TSX, [SCRIPT], { cwd: root, encoding: 'utf8' });

            expect(result.status).toBe(1);
            expect(result.stderr).toBe('Expected a command, align, check-dist-tag, plan, plan-tag, got "".\n');
        });
    });
});
