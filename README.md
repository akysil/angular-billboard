# angular-billboard

[![npm version](https://img.shields.io/npm/v/angular-billboard.svg)](https://www.npmjs.com/package/angular-billboard)
[![CI](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml/badge.svg)](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml)

[billboard.js](https://naver.github.io/billboard.js/) charts for Angular.

angular-billboard is a thin wrapper: one standalone component that takes billboard.js options and gives you the billboard.js chart instance. Everything about chart options and the chart API is documented by billboard.js itself:

- [billboard.js API documentation](https://naver.github.io/billboard.js/release/latest/doc/)
- [billboard.js examples](https://naver.github.io/billboard.js/demo/)

## Compatibility

Each angular-billboard major version matches an Angular major version.

| angular-billboard | Angular | billboard.js | Demo                                                        | StackBlitz                                                                                               |
| ----------------- | ------- | ------------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 18.x              | ^18.0.0 | ^4.0.0       | [v18 demo](https://akysil.github.io/angular-billboard/v18/) | [v18 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng18) |
| 17.x              | ^17.3.0 | ^4.0.0       | [v17 demo](https://akysil.github.io/angular-billboard/v17/) | [v17 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng17) |

## Install

With the Angular CLI, install the version that matches your Angular major:

```bash
ng add angular-billboard@18
```

`ng add` installs angular-billboard and billboard.js, and adds the billboard.js stylesheet to your application's `styles` in `angular.json`.

To set it up by hand instead, install both packages:

```bash
npm install angular-billboard@18 billboard.js@4
```

Then add the stylesheet to the `styles` of your application's build target in `angular.json`:

```json
"styles": ["src/styles.css", "node_modules/billboard.js/dist/billboard.css"]
```

## Quick start

[Open in StackBlitz](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng18) to try a bar chart. For another Angular version, use its starter from the [compatibility table](#compatibility).

Import `AngularBillboardComponent` into a standalone component and pass it billboard.js options:

```ts src/app/sales-chart.component.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { bar, type ChartOptions } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-sales-chart',
    standalone: true,
    templateUrl: './sales-chart.component.html',
})
export class SalesChartComponent {
    readonly options: ChartOptions = {
        data: {
            columns: [
                ['2025', 30, 200, 100, 400],
                ['2026', 130, 100, 140, 200],
            ],
            type: bar(),
        },
    };
}
```

```html src/app/sales-chart.component.html
<angular-billboard [options]="options" />
```

The chart renders inside `<angular-billboard>`, so any `bindto` in the options is ignored. When `options` changes to a new object, the chart is destroyed and created again with the new options. The chart is destroyed with the component.

## Using the chart instance

`chartInit` emits the billboard.js chart each time one is created. Keep it to call the [chart API](https://naver.github.io/billboard.js/release/latest/doc/Chart.html), for example `load()` for live data, which updates the chart without creating it again:

```ts src/app/visits-chart.component.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { type Chart, type ChartOptions, line } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-visits-chart',
    standalone: true,
    templateUrl: './visits-chart.component.html',
})
export class VisitsChartComponent {
    protected chart?: Chart;

    readonly options: ChartOptions = {
        data: {
            columns: [['visits', 120, 150, 90, 180]],
            type: line(),
        },
    };

    refresh(visits: number[]): void {
        this.chart?.load({ columns: [['visits', ...visits]] });
    }
}
```

```html src/app/visits-chart.component.html
<angular-billboard [options]="options" (chartInit)="chart = $event" />
<button type="button" (click)="refresh([90, 160, 130, 210])">Refresh</button>
```

## Callbacks and change detection

The chart is created outside Angular's zone, so that its mouse listeners and animations don't run change detection on every frame. In an application that uses zone.js, callbacks in the options, such as `data.onclick`, therefore run outside the zone too. To update the view from a callback, set a signal inside `NgZone.run()`:

```ts src/app/share-chart.component.ts
import { ChangeDetectionStrategy, Component, inject, NgZone, signal } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { type ChartOptions, pie } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-share-chart',
    standalone: true,
    templateUrl: './share-chart.component.html',
})
export class ShareChartComponent {
    private readonly zone = inject(NgZone);

    readonly selected = signal<string | null>(null);

    readonly options: ChartOptions = {
        data: {
            columns: [
                ['chrome', 64],
                ['safari', 19],
                ['firefox', 3],
            ],
            onclick: (item) => this.zone.run(() => this.selected.set(item.id)),
            type: pie(),
        },
    };
}
```

```html src/app/share-chart.component.html
<angular-billboard [options]="options" />
@if (selected(); as id) {
    <p>Selected: {{ id }}</p>
}
```

## Server-side rendering

The chart is created in the browser after the component's first render. On the server, and during prerendering, `<angular-billboard>` renders as an empty element and billboard.js is not called, so no extra setup is needed for SSR.

## Smaller bundles

billboard.js ships as ES modules, and each chart type and optional feature is a module you import and call. Only the modules you use end up in your bundle:

```ts src/app/zoom-options.ts
import { type ChartOptions, line, zoom } from 'billboard.js';

export const zoomOptions: ChartOptions = {
    data: {
        columns: [['temperature', 12, 14, 13, 17, 21, 19]],
        type: line(),
    },
    zoom: {
        enabled: zoom(),
    },
};
```

Use the module functions (`type: line()`), not type names as strings (`type: 'line'`): a string does not load the module it names.

## Canvas rendering

For charts with many data points, billboard.js 4 can draw on a single `<canvas>` instead of SVG. Import the chart types and `canvas` from the `billboard.js/canvas` entry point and set `render.mode`:

```ts src/app/canvas-options.ts
import { bar, canvas, type ChartOptions } from 'billboard.js/canvas';

export const canvasOptions: ChartOptions = {
    data: {
        columns: [['requests', ...Array.from({ length: 5000 }, (_, index) => index % 100)]],
        type: bar(),
    },
    render: {
        mode: canvas(),
    },
};
```

Pass these options to `<angular-billboard>` like any others. See the billboard.js notes on [canvas rendering mode](https://github.com/naver/billboard.js/blob/master/CHANGELOG-v4.md#canvas-rendering-mode) for the chart types and options it supports.

## API

`AngularBillboardComponent`, selector `angular-billboard`:

| Member      | Kind            | Type           | Description                                                                      |
| ----------- | --------------- | -------------- | -------------------------------------------------------------------------------- |
| `options`   | input, required | `ChartOptions` | billboard.js options. A new object creates the chart again. `bindto` is ignored. |
| `chartInit` | output          | `Chart`        | The billboard.js chart, emitted each time one is created.                        |

## Migrating from 0.x

0.x supported Angular 4 and billboard.js 1.x. From 17.0.0 on, the API is a single standalone component:

| 0.x                                                   | 17.x and later                                           |
| ----------------------------------------------------- | -------------------------------------------------------- |
| `AngularBillboardModule` in an `NgModule`'s `imports` | `AngularBillboardComponent` in a component's `imports`   |
| `AngularBillboardService.generate(options)`           | Pass the options to the component: `[options]="options"` |
| `[chart]="chart"` with a chart from the service       | `(chartInit)="chart = $event"` gives you the chart       |
| Stylesheet linked from a CDN or `.angular-cli.json`   | `ng add` adds it to `angular.json`                       |

The selector is still `<angular-billboard>`. To move from billboard.js 1.x to 4.x, see the billboard.js [changelog](https://github.com/naver/billboard.js/releases), in particular the switch to imported chart type modules described in [Smaller bundles](#smaller-bundles).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
