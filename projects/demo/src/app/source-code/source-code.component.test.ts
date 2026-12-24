import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SourceCodeComponent } from './source-code.component';

let code: string;
let fixture: ComponentFixture<SourceCodeComponent>;
let http: HttpTestingController;
let loaded: string;
let missing: string;

describe(SourceCodeComponent, () => {
    beforeEach(() => {
        code = 'export class LineExampleComponent {}';
        loaded = 'line/line-example.component.ts';
        missing = 'line/line-example.component.html';
        TestBed.configureTestingModule({ providers: [provideHttpClient(withFetch()), provideHttpClientTesting()] });
        fixture = TestBed.createComponent(SourceCodeComponent);
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        http.verify();
    });

    it('shows the files that loaded and marks the ones that failed', async () => {
        fixture.componentRef.setInput('files', [loaded, missing]);
        fixture.detectChanges();
        http.expectOne(`examples/${loaded}`).flush(code);
        http.expectOne(`examples/${missing}`).flush('Not found', { status: 404, statusText: 'Not Found' });
        fixture.detectChanges();
        await fixture.whenStable();
        const figures = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('figure'));
        expect(figures.map((figure) => figure.querySelector('figcaption')?.textContent)).toEqual([loaded, missing]);
        expect(figures[0].querySelector('pre')?.textContent).toBe(code);
        expect(figures[1].querySelector('pre')).toBeNull();
        expect(figures[1].textContent).toContain('This file could not be loaded.');
    });
});
