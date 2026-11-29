import { type ComponentFixture, TestBed } from '@angular/core/testing';

import type { Chart } from 'billboard.js';
import { bb } from 'billboard.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemesExampleComponent } from './themes-example.component';

const THEME = 'dark';
const THEME_HREF = `themes/${THEME}.min.css`;
const NEXT_THEME = 'modern';
const NEXT_THEME_HREF = `themes/${NEXT_THEME}.min.css`;
const BROKEN_THEME = 'missing';
const COLOR_CACHE = '__colorPattern__';
const CACHED_COLORS = ['#000000'];
const FAKE_CHART = { destroy: (): void => undefined } as unknown as Chart;

function stylesheet(href = THEME_HREF): HTMLLinkElement | null {
    return document.head.querySelector(`link[href="${href}"]`);
}

function themeLinks(): HTMLLinkElement[] {
    return Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[href^="themes/"]'));
}

function cache(): Record<string, unknown> {
    return document.body as unknown as Record<string, unknown>;
}

describe('ThemesExampleComponent', () => {
    let component: ThemesExampleComponent;
    let fixture: ComponentFixture<ThemesExampleComponent>;

    beforeEach(() => {
        vi.spyOn(bb, 'generate').mockReturnValue(FAKE_CHART);
        fixture = TestBed.createComponent(ThemesExampleComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
        vi.restoreAllMocks();
    });

    it('loads the theme stylesheet, then creates the chart again with fresh colors', () => {
        const initial = component.options();

        component.select(THEME);

        expect(stylesheet()?.rel).toBe('stylesheet');
        expect(component.options()).toBe(initial);

        cache()[COLOR_CACHE] = CACHED_COLORS;
        stylesheet()!.dispatchEvent(new Event('load'));

        expect(component.options()).not.toBe(initial);
        expect(component.options()).toEqual(initial);
        expect(cache()[COLOR_CACHE]).toBeUndefined();
    });

    it('goes back to the default stylesheet', () => {
        component.select(THEME);
        const themed = component.options();
        cache()[COLOR_CACHE] = CACHED_COLORS;

        component.select('');

        expect(stylesheet()).toBeNull();
        expect(component.options()).not.toBe(themed);
        expect(cache()[COLOR_CACHE]).toBeUndefined();
    });

    it('keeps the applied stylesheet until the next theme loads', () => {
        component.select(THEME);
        const applied = stylesheet()!;
        applied.dispatchEvent(new Event('load'));

        component.select(NEXT_THEME);

        expect(themeLinks()).toEqual([applied, stylesheet(NEXT_THEME_HREF)]);

        stylesheet(NEXT_THEME_HREF)!.dispatchEvent(new Event('load'));

        expect(themeLinks()).toEqual([stylesheet(NEXT_THEME_HREF)]);
        expect(component.theme()).toBe(NEXT_THEME);
    });

    it('keeps the default stylesheet when the first theme fails to load', () => {
        const initial = component.options();

        component.select(BROKEN_THEME);
        themeLinks()[0].dispatchEvent(new Event('error'));

        expect(component.theme()).toBe('');
        expect(themeLinks()).toEqual([]);
        expect(component.options()).toBe(initial);
    });

    it('keeps the applied theme, without loading it again, when another theme fails to load', () => {
        component.select(THEME);
        const applied = stylesheet()!;
        applied.dispatchEvent(new Event('load'));
        const themed = component.options();

        component.select(BROKEN_THEME);
        const [, broken] = themeLinks();
        broken.dispatchEvent(new Event('error'));

        expect(component.theme()).toBe(THEME);
        expect(themeLinks()).toEqual([applied]);
        expect(applied.href).toContain(THEME_HREF);
        expect(component.options()).toBe(themed);
    });

    it('ignores a theme that finishes loading after another was picked', () => {
        component.select(THEME);
        const superseded = stylesheet()!;

        component.select(NEXT_THEME);
        superseded.dispatchEvent(new Event('load'));
        superseded.dispatchEvent(new Event('error'));

        expect(component.theme()).toBe(NEXT_THEME);
        expect(themeLinks()).toEqual([stylesheet(NEXT_THEME_HREF)]);
    });

    it('removes the theme when the page closes', () => {
        component.select(THEME);
        cache()[COLOR_CACHE] = CACHED_COLORS;

        fixture.destroy();

        expect(stylesheet()).toBeNull();
        expect(cache()[COLOR_CACHE]).toBeUndefined();
    });
});
