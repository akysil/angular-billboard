import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { type Chart, type ChartOptions, spline } from 'billboard.js';

const POINTS = 10;

function wave(name: string, step: number, phase: number): [string, ...number[]] {
    return [name, ...Array.from({ length: POINTS }, (_, index) => Math.round(100 + 80 * Math.sin((step + index) / 2 + phase)))];
}

function columns(step: number): [string, ...number[]][] {
    return [wave('cpu', step, 0), wave('memory', step, 2)];
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-live-updates-example',
    standalone: true,
    templateUrl: './live-updates-example.component.html',
})
export class LiveUpdatesExampleComponent {
    private step = 0;

    protected chart?: Chart;

    readonly options: ChartOptions = {
        data: {
            columns: columns(0),
            type: spline(),
        },
    };

    constructor() {
        const timer = setInterval(() => this.update(), 1000);

        inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }

    update(): void {
        this.step += 1;
        this.chart?.load({ columns: columns(this.step) });
    }
}
