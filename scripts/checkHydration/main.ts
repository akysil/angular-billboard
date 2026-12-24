import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { basename, join, resolve } from 'node:path';

import { chromium } from 'playwright';
import waitOn from 'wait-on';

import { CONFIG } from './CONFIG';
import { CONSTANTS } from './CONSTANTS';

const { PORT, SERVER_TIMEOUT_MS } = CONFIG;
const { EMPTY_CHART_HOST, HYDRATED_LOG } = CONSTANTS;
const APP_URL = `http://localhost:${PORT}/`;

declare global {
    interface Window {
        bb?: { instance: unknown[] };
    }
}

/**
 * `tsx scripts/checkHydration <app>` serves a server-rendered app built from the `e2e/hydration` sources, then checks in a browser
 * that one chart hydrates without errors, is replaced when its options change, and is destroyed on navigation.
 */
export async function main({ appDir }: { appDir: string }): Promise<string> {
    const app = resolve(appDir);
    const server = spawn(process.execPath, [join(app, 'dist', basename(app), 'server', 'server.mjs')], {
        env: { ...process.env, NG_ALLOWED_HOSTS: 'localhost', PORT: String(PORT) },
        stdio: 'inherit',
    });

    try {
        await waitOn({ resources: [`http-get://localhost:${PORT}/`], timeout: SERVER_TIMEOUT_MS });
        assert.match(await (await fetch(APP_URL)).text(), EMPTY_CHART_HOST, 'The server should render an empty chart host.');

        const browser = await chromium.launch();

        try {
            const page = await browser.newPage();
            const errors: string[] = [];
            const logs: string[] = [];
            page.on('console', (message) => (message.type() === 'error' ? errors : logs).push(message.text()));
            page.on('pageerror', (error) => errors.push(error.message));

            await page.goto(APP_URL);
            await page.locator('.bb-target-first').waitFor();
            assert.equal(await page.evaluate(() => window.bb?.instance.length), 1, 'Hydration should create one chart.');

            await page.getByRole('button', { name: 'Replace' }).click();
            await page.locator('.bb-target-second').waitFor();
            assert.equal(await page.evaluate(() => window.bb?.instance.length), 1, 'New options should replace the chart.');
            assert.equal(await page.locator('.bb-target-first').count(), 0, 'New options should remove the previous chart.');

            await page.getByRole('link', { name: 'Away' }).click();
            await page.locator('angular-billboard').waitFor({ state: 'detached' });
            assert.equal(await page.evaluate(() => window.bb?.instance.length), 0, 'Navigating away should destroy the chart.');

            assert.ok(
                logs.some((log) => HYDRATED_LOG.test(log)),
                'Angular should hydrate every component.',
            );
            assert.deepEqual(errors, [], 'The page should log no errors.');
        } finally {
            await browser.close();
        }
    } finally {
        server.kill();
    }

    return `${APP_URL} hydrated one chart, replaced it and destroyed it.`;
}
