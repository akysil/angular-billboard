import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart } from 'billboard.js';
import { bb } from 'billboard.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemesExampleComponent } from './themes-example.component';

const COLOR_CACHE = '__colorPattern__';
const cache = document.body as unknown as Record<string, unknown>;

function findStylesheet({ name }: { name: string }): HTMLLinkElement | null {
    return document.head.querySelector(`link[href="themes/${name}.min.css"]`);
}

function getThemeLinks(): HTMLLinkElement[] {
    return Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[href^="themes/"]'));
}

let brokenTheme: string;
let cachedColors: string[];
let component: ThemesExampleComponent;
let fixture: ComponentFixture<ThemesExampleComponent>;
let nextTheme: string;
let theme: string;

describe(ThemesExampleComponent, () => {
    beforeEach(() => {
        brokenTheme = 'missing';
        cachedColors = ['#000000'];
        nextTheme = 'modern';
        theme = 'dark';
        vi.spyOn(bb, 'generate').mockReturnValue({ destroy: vi.fn() } as unknown as Chart);
        fixture = TestBed.createComponent(ThemesExampleComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('loads the theme stylesheet, then creates the chart again with fresh colors', () => {
        const initial = component.options();
        component.select({ theme });
        expect(findStylesheet({ name: theme })?.rel).toBe('stylesheet');
        expect(component.options()).toBe(initial);
        cache[COLOR_CACHE] = cachedColors;
        findStylesheet({ name: theme })!.dispatchEvent(new Event('load'));
        expect(component.options()).not.toBe(initial);
        expect(component.options()).toEqual(initial);
        expect(cache[COLOR_CACHE]).toBeUndefined();
    });

    it('goes back to the default stylesheet', () => {
        component.select({ theme });
        const themed = component.options();
        cache[COLOR_CACHE] = cachedColors;
        component.select({ theme: '' });
        expect(findStylesheet({ name: theme })).toBeNull();
        expect(component.options()).not.toBe(themed);
        expect(cache[COLOR_CACHE]).toBeUndefined();
    });

    it('keeps the applied stylesheet until the next theme loads', () => {
        component.select({ theme });
        const applied = findStylesheet({ name: theme })!;
        applied.dispatchEvent(new Event('load'));
        component.select({ theme: nextTheme });
        expect(getThemeLinks()).toEqual([applied, findStylesheet({ name: nextTheme })]);
        findStylesheet({ name: nextTheme })!.dispatchEvent(new Event('load'));
        expect(getThemeLinks()).toEqual([findStylesheet({ name: nextTheme })]);
        expect(component.theme()).toBe(nextTheme);
    });

    it('keeps the default stylesheet when the first theme fails to load', () => {
        const initial = component.options();
        component.select({ theme: brokenTheme });
        getThemeLinks()[0].dispatchEvent(new Event('error'));
        expect(component.theme()).toBe('');
        expect(getThemeLinks()).toEqual([]);
        expect(component.options()).toBe(initial);
    });

    it('keeps the applied theme, without loading it again, when another theme fails to load', () => {
        component.select({ theme });
        const applied = findStylesheet({ name: theme })!;
        applied.dispatchEvent(new Event('load'));
        const themed = component.options();
        component.select({ theme: brokenTheme });
        const [, broken] = getThemeLinks();
        broken.dispatchEvent(new Event('error'));
        expect(component.theme()).toBe(theme);
        expect(getThemeLinks()).toEqual([applied]);
        expect(applied.href).toContain(`themes/${theme}.min.css`);
        expect(component.options()).toBe(themed);
    });

    it('ignores a theme that finishes loading after another was picked', () => {
        component.select({ theme });
        const superseded = findStylesheet({ name: theme })!;
        component.select({ theme: nextTheme });
        superseded.dispatchEvent(new Event('load'));
        superseded.dispatchEvent(new Event('error'));
        expect(component.theme()).toBe(nextTheme);
        expect(getThemeLinks()).toEqual([findStylesheet({ name: nextTheme })]);
    });

    it('removes the theme when the page closes', () => {
        component.select({ theme });
        cache[COLOR_CACHE] = cachedColors;
        fixture.destroy();
        expect(findStylesheet({ name: theme })).toBeNull();
        expect(cache[COLOR_CACHE]).toBeUndefined();
    });
});
