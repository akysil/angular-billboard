import { readFileSync } from 'node:fs';

import { Location } from '@angular/common';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { Chart } from 'billboard.js';
import { bb } from 'billboard.js';
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { DATA } from './DATA';
import type { Example } from './models';

const { EXAMPLES } = DATA;
const SOURCE = 'source of';

function flushSources({ example }: { example: Example }): void {
    for (const path of example.files) {
        http.expectOne(`examples/${path}`).flush(`${SOURCE} ${path}`);
    }
}

function installedVersion({ packageJson }: { packageJson: string }): string {
    return (JSON.parse(readFileSync(packageJson, 'utf8')) as { version: string }).version;
}

function text({ element }: { element: Element | null }): string | undefined {
    return element?.textContent?.trim();
}

let generate: MockInstance<typeof bb.generate>;
let harness: RouterTestingHarness;
let http: HttpTestingController;

describe(AppComponent, () => {
    beforeEach(async () => {
        vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
        generate = vi.spyOn(bb, 'generate').mockReturnValue({ destroy: vi.fn(), load: vi.fn() } as unknown as Chart);
        TestBed.configureTestingModule({ providers: [provideHttpClient(withFetch()), provideHttpClientTesting(), provideRouter(routes, withComponentInputBinding())] });
        harness = await RouterTestingHarness.create();
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        http.verify();
        vi.useRealTimers();
    });

    it('links to every example', () => {
        const fixture = TestBed.createComponent(AppComponent);
        fixture.detectChanges();
        const element = fixture.nativeElement as HTMLElement;
        expect(text({ element: element.querySelector('h1') })).toBe('angular-billboard demo');
        expect([...element.querySelectorAll('nav a')].map((link) => text({ element: link }))).toEqual(EXAMPLES.map((example) => example.title));
    });

    it('shows the versions it runs', async () => {
        const fixture = TestBed.createComponent(AppComponent);
        fixture.detectChanges();
        await fixture.componentInstance.versions.billboard;
        await fixture.whenStable();
        fixture.detectChanges();
        const angularBillboard = installedVersion({ packageJson: 'projects/angular-billboard/package.json' });
        const angular = installedVersion({ packageJson: 'node_modules/@angular/core/package.json' });
        const billboard = installedVersion({ packageJson: 'node_modules/billboard.js/package.json' });
        expect(text({ element: (fixture.nativeElement as HTMLElement).querySelector('.versions') })).toBe(
            `angular-billboard ${angularBillboard} · Angular ${angular} · billboard.js ${billboard}`,
        );
    });

    it('redirects unknown paths to the first example', async () => {
        await harness.navigateByUrl('/unknown');
        flushSources({ example: EXAMPLES[0] });
        expect(TestBed.inject(Location).path()).toBe(`/${EXAMPLES[0].path}`);
    });

    it.each(EXAMPLES)('shows the $title example with its chart and source', async (example) => {
        await harness.navigateByUrl(`/${example.path}`);
        flushSources({ example });
        await harness.fixture.whenStable();
        harness.detectChanges();
        const element = harness.routeNativeElement!;
        expect(text({ element: element.querySelector('h2') })).toBe(example.title);
        expect(element.querySelector('a')?.getAttribute('href')).toBe(example.upstream);
        expect(element.querySelectorAll('angular-billboard').length).toBeGreaterThan(0);
        expect(generate).toHaveBeenCalled();
        expect([...element.querySelectorAll('figcaption')].map((caption) => text({ element: caption }))).toEqual(example.files);
        expect([...element.querySelectorAll('pre')].map((code) => text({ element: code }))).toEqual(example.files.map((path) => `${SOURCE} ${path}`));
    });
});
