# angular-billboard

[![npm version](https://img.shields.io/npm/v/angular-billboard.svg)](https://www.npmjs.com/package/angular-billboard)
[![CI](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml/badge.svg)](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml)

[billboard.js](https://naver.github.io/billboard.js/) charts for Angular: one standalone component that takes billboard.js options and emits the chart. For options and the chart API, see the [billboard.js docs](https://naver.github.io/billboard.js/release/latest/doc/) and [examples](https://naver.github.io/billboard.js/demo/).

## Install

```bash
ng add angular-billboard
```

It picks the version for your Angular, installs billboard.js and adds its stylesheet to `angular.json`. Without the CLI, run `npm install angular-billboard@<Angular major> billboard.js@4` and add `node_modules/billboard.js/dist/billboard.css` to `styles` in `angular.json`.

## Versions

Each major version matches Angular's.

| angular-billboard | Angular | Demo                                                        | StackBlitz                                                                                               |
| ----------------- | ------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 18.x              | ^18.0.0 | [v18 demo](https://akysil.github.io/angular-billboard/v18/) | [v18 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng18) |
| 17.x              | ^17.3.0 | [v17 demo](https://akysil.github.io/angular-billboard/v17/) | [v17 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng17) |

## Usage

Import `AngularBillboardComponent` and pass it billboard.js options. Keep the chart from `chartInit` to call the [chart API](https://naver.github.io/billboard.js/release/latest/doc/Chart.html), such as `load()`:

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

| Member      | Kind            | Type           | Description                                                                      |
| ----------- | --------------- | -------------- | -------------------------------------------------------------------------------- |
| `options`   | input, required | `ChartOptions` | billboard.js options. A new object creates the chart again. `bindto` is ignored. |
| `chartInit` | output          | `Chart`        | The billboard.js chart, emitted each time one is created.                        |

The chart is destroyed with the component.

## Callbacks

The chart runs outside Angular's zone, so with zone.js, option callbacks such as `data.onclick` do too. Update the view from them inside `NgZone.run()`:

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

On the server, `<angular-billboard>` renders empty and billboard.js is not called. No setup is needed.

## Smaller bundles

Chart types and features are modules: only those you import are bundled. Use `type: line()`, not `type: 'line'`, which loads nothing.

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

## Canvas rendering

For large datasets, billboard.js 4 can draw on one `<canvas>`: import from `billboard.js/canvas` and set `render.mode`. See [canvas rendering mode](https://github.com/naver/billboard.js/blob/master/CHANGELOG-v4.md#canvas-rendering-mode) for what it supports.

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

## Migrating from 0.x

0.x targeted Angular 4 and billboard.js 1.x.

| 0.x                                                   | 17.x and later                                           |
| ----------------------------------------------------- | -------------------------------------------------------- |
| `AngularBillboardModule` in an `NgModule`'s `imports` | `AngularBillboardComponent` in a component's `imports`   |
| `AngularBillboardService.generate(options)`           | Pass the options to the component: `[options]="options"` |
| `[chart]="chart"` with a chart from the service       | `(chartInit)="chart = $event"` gives you the chart       |
| Stylesheet linked from a CDN or `.angular-cli.json`   | `ng add` adds it to `angular.json`                       |

The selector is unchanged. For billboard.js 1.x to 4.x, see its [changelog](https://github.com/naver/billboard.js/releases).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
