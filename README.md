# angular-billboard

[![npm version](https://img.shields.io/npm/v/angular-billboard.svg)](https://www.npmjs.com/package/angular-billboard)
[![CI](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml/badge.svg)](https://github.com/akysil/angular-billboard/actions/workflows/ci.yml)

[billboard.js](https://naver.github.io/billboard.js/) charts for Angular: one standalone component that takes billboard.js options and emits the chart. For options and the chart API, see the [billboard.js docs](https://naver.github.io/billboard.js/release/latest/doc/) and [examples](https://naver.github.io/billboard.js/demo/).

## Install

```bash
ng add angular-billboard
```

It picks the version for your Angular, installs billboard.js and adds its stylesheet to `angular.json`.

Without the CLI, run: `npm install angular-billboard@<Angular major> billboard.js@4` and add `node_modules/billboard.js/dist/billboard.css` to `styles` in `angular.json`.

## Versions

Only the latest major gets fixes.

| angular-billboard | Angular | Demo                                                        | StackBlitz                                                                                               |
| ----------------- | ------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 22.x              | ^22.0.0 | [v22 demo](https://akysil.github.io/angular-billboard/v22/) | [v22 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng22) |
| 21.x              | ^21.0.0 | [v21 demo](https://akysil.github.io/angular-billboard/v21/) | [v21 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng21) |
| 20.x              | ^20.0.0 | [v20 demo](https://akysil.github.io/angular-billboard/v20/) | [v20 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng20) |
| 19.x              | ^19.0.0 | [v19 demo](https://akysil.github.io/angular-billboard/v19/) | [v19 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng19) |
| 18.x              | ^18.0.0 | [v18 demo](https://akysil.github.io/angular-billboard/v18/) | [v18 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng18) |
| 17.x              | ^17.3.0 | [v17 demo](https://akysil.github.io/angular-billboard/v17/) | [v17 starter](https://stackblitz.com/github/akysil/angular-billboard/tree/main/examples/stackblitz-ng17) |

## Usage

Import `AngularBillboardComponent` and pass it billboard.js options. Keep the chart from `chartInit` to call the [chart API](https://naver.github.io/billboard.js/release/latest/doc/Chart.html):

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
}
```

```html src/app/visits-chart.component.html
<angular-billboard [options]="options" (chartInit)="chart = $event" />
```

| Member      | Kind            | Type           | Description                                                                      |
| ----------- | --------------- | -------------- | -------------------------------------------------------------------------------- |
| `options`   | input, required | `ChartOptions` | billboard.js options. A new object creates the chart again. `bindto` is ignored. |
| `chartInit` | output          | `Chart`        | The billboard.js chart, emitted each time one is created.                        |

The chart is destroyed with the component.

Option callbacks such as `data.onclick` run outside Angular's zone, so update the view from them with signals.

On the server, `<angular-billboard>` renders empty and billboard.js is not called, so SSR needs no setup.
