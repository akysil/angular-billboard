import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { bar, type ChartOptions } from 'billboard.js';

/** The theme stylesheets that billboard.js ships in `billboard.js/dist/theme/`. */
const THEMES = ['dark', 'datalab', 'graph', 'insight', 'modern'];

/** Where billboard.js caches the theme colors after the first chart reads them. */
const COLOR_CACHE = '__colorPattern__';

const OPTIONS: ChartOptions = {
    data: {
        columns: [
            ['data1', 30, 200, 100, 400, 150, 250],
            ['data2', 130, 100, 140, 200, 150, 50],
            ['data3', 230, 50, 240, 100, 250, 150],
        ],
        type: bar(),
    },
};

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-themes-example',
    standalone: true,
    templateUrl: './themes-example.component.html',
})
export class ThemesExampleComponent {
    /** The stylesheet of the applied theme, `null` for the default. */
    private applied: HTMLLinkElement | null = null;
    /** The name of the applied theme, `''` for the default. */
    private appliedTheme = '';
    private readonly document = inject(DOCUMENT);
    /** The stylesheet of a theme that is still loading. */
    private pending: HTMLLinkElement | null = null;

    readonly options = signal<ChartOptions>(OPTIONS);
    readonly theme = signal('');
    readonly themes = THEMES;

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            this.pending?.remove();
            this.applied?.remove();
            this.clearColors();
        });
    }

    select(theme: string): void {
        this.theme.set(theme);
        this.pending?.remove();
        this.pending = null;

        if (!theme) {
            this.useStylesheet(null, '');

            return;
        }

        // The applied stylesheet stays in place until the new one loads, so a failed load leaves the chart as it is.
        const stylesheet = this.document.createElement('link');
        stylesheet.rel = 'stylesheet';
        // The demo copies billboard.js/dist/theme/*.min.css to themes/ (see "assets" in angular.json).
        stylesheet.href = `themes/${theme}.min.css`;
        stylesheet.addEventListener('load', () => stylesheet === this.pending && this.useStylesheet(stylesheet, theme));
        stylesheet.addEventListener('error', () => {
            if (stylesheet === this.pending) {
                stylesheet.remove();
                this.pending = null;
                this.theme.set(this.appliedTheme);
            }
        });
        this.pending = stylesheet;
        this.document.head.append(stylesheet);
    }

    /**
     * billboard.js reads the theme colors once and caches them on `document.body`, so charts created later keep the colors of the first theme.
     * Clearing the cache lets the next chart read the colors of the current stylesheet.
     */
    private clearColors(): void {
        delete (this.document.body as unknown as Record<string, unknown>)[COLOR_CACHE];
    }

    /** Replaces the applied stylesheet and creates the chart again with its colors. */
    private useStylesheet(stylesheet: HTMLLinkElement | null, theme: string): void {
        this.applied?.remove();
        this.applied = stylesheet;
        this.appliedTheme = theme;
        this.pending = null;
        // A new options object creates the chart again.
        this.clearColors();
        this.options.set({ ...OPTIONS });
    }
}
