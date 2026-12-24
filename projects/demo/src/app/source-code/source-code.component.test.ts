import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach, describe, expect, it } from 'vitest';

import { SourceCodeComponent } from './source-code.component';

const LOADED = 'line/line-example.component.ts';
const MISSING = 'line/line-example.component.html';
const CODE = 'export class LineExampleComponent {}';
const UNAVAILABLE = 'This file could not be loaded.';

describe('SourceCodeComponent', () => {
    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('shows the files that loaded and marks the ones that failed', async () => {
        TestBed.configureTestingModule({ providers: [provideHttpClient(withFetch()), provideHttpClientTesting()] });
        const fixture = TestBed.createComponent(SourceCodeComponent);
        fixture.componentRef.setInput('files', [LOADED, MISSING]);
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne(`examples/${LOADED}`).flush(CODE);
        http.expectOne(`examples/${MISSING}`).flush('Not found', { status: 404, statusText: 'Not Found' });
        fixture.detectChanges();
        await fixture.whenStable();

        const figures = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('figure'));

        expect(figures.map((figure) => figure.querySelector('figcaption')?.textContent)).toEqual([LOADED, MISSING]);
        expect(figures[0].querySelector('pre')?.textContent).toBe(CODE);
        expect(figures[1].querySelector('pre')).toBeNull();
        expect(figures[1].textContent).toContain(UNAVAILABLE);
    });
});
