import type { Type } from '@angular/core';

/**
 * One page of the demo gallery.
 */
export interface Example {
    /** One sentence on what the example shows. */
    description: string;
    /** Source files shown on the page, relative to `examples/`. */
    files: string[];
    /** Loads the component that renders the example. */
    load: () => Promise<Type<unknown>>;
    /** Route path of the page. */
    path: string;
    /** Page title and navigation label. */
    title: string;
    /** The matching billboard.js example or documentation. */
    upstream: string;
}

const BILLBOARD_DEMO = 'https://naver.github.io/billboard.js/demo/';

/**
 * Every example, in navigation order.
 */
export const EXAMPLES: Example[] = [
    {
        description: 'A line chart with two series.',
        files: ['line/line-example.component.ts', 'line/line-example.component.html'],
        load: () => import('./examples/line/line-example.component').then((m) => m.LineExampleComponent),
        path: 'line',
        title: 'Line',
        upstream: `${BILLBOARD_DEMO}#Chart.LineChart`,
    },
    {
        description: 'A bar chart with two series.',
        files: ['bar/bar-example.component.ts', 'bar/bar-example.component.html'],
        load: () => import('./examples/bar/bar-example.component').then((m) => m.BarExampleComponent),
        path: 'bar',
        title: 'Bar',
        upstream: `${BILLBOARD_DEMO}#Chart.BarChart`,
    },
    {
        description: 'A pie chart that becomes a donut chart. Switching passes new options, so the chart is created again.',
        files: ['pie-donut/pie-donut-example.component.ts', 'pie-donut/pie-donut-example.component.html'],
        load: () => import('./examples/pie-donut/pie-donut-example.component').then((m) => m.PieDonutExampleComponent),
        path: 'pie-donut',
        title: 'Pie and donut',
        upstream: `${BILLBOARD_DEMO}#Chart.DonutChart`,
    },
    {
        description: 'New data every second through chart.load(), which updates the chart without creating it again.',
        files: ['live-updates/live-updates-example.component.ts', 'live-updates/live-updates-example.component.html'],
        load: () => import('./examples/live-updates/live-updates-example.component').then((m) => m.LiveUpdatesExampleComponent),
        path: 'live-updates',
        title: 'Live updates',
        upstream: `${BILLBOARD_DEMO}#Data.LoadData`,
    },
    {
        description: 'Zoom with the mouse wheel or a pinch, drag to pan, and reset through the chart API.',
        files: ['zoom/zoom-example.component.ts', 'zoom/zoom-example.component.html'],
        load: () => import('./examples/zoom/zoom-example.component').then((m) => m.ZoomExampleComponent),
        path: 'zoom',
        title: 'Zoom',
        upstream: `${BILLBOARD_DEMO}#Interaction.Zoom`,
    },
    {
        description: 'The billboard.js theme stylesheets. Changing the stylesheet creates the chart again, so it picks up the theme colors.',
        files: ['themes/themes-example.component.ts', 'themes/themes-example.component.html'],
        load: () => import('./examples/themes/themes-example.component').then((m) => m.ThemesExampleComponent),
        path: 'themes',
        title: 'Themes',
        upstream: 'https://github.com/naver/billboard.js/wiki/Themes',
    },
    {
        description: 'Three series of 2,000 points each, drawn on a single canvas instead of SVG.',
        files: ['canvas/canvas-example.component.ts', 'canvas/canvas-example.component.html'],
        load: () => import('./examples/canvas/canvas-example.component').then((m) => m.CanvasExampleComponent),
        path: 'canvas',
        title: 'Canvas rendering',
        upstream: 'https://github.com/naver/billboard.js/blob/master/CHANGELOG-v4.md#canvas-rendering-mode',
    },
    {
        description: 'Twelve charts on one page, each in its own angular-billboard component.',
        files: ['many-charts/many-charts-example.component.ts', 'many-charts/many-charts-example.component.html', 'many-charts/many-charts-example.component.css'],
        load: () => import('./examples/many-charts/many-charts-example.component').then((m) => m.ManyChartsExampleComponent),
        path: 'many-charts',
        title: 'Many charts',
        upstream: BILLBOARD_DEMO,
    },
];
