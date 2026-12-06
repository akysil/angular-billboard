import { afterNextRender, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AngularBillboardComponent } from 'angular-billboard';
import { bb, type ChartOptions, line } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent, RouterLink],
    selector: 'app-chart-page',
    templateUrl: './chart-page.component.html',
})
export class ChartPageComponent {
    readonly options = signal<ChartOptions>({ data: { columns: [['first', 30, 200, 100]], type: line() } });
    readonly secondOptions: ChartOptions = { data: { columns: [['second', 50, 20, 10]], type: line() } };

    constructor() {
        // Lets the hydration check count live charts through billboard.js's instance list.
        afterNextRender(() => Object.assign(window, { bb }));
    }
}
