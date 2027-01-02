import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { Chart, ChartOptions, spline } from 'billboard.js';

const POINTS = 10;

function createWave({ name, phase, step }: { name: string; phase: number; step: number }): [string, ...number[]] {
    return [name, ...Array.from({ length: POINTS }, (_, index) => Math.round(100 + 80 * Math.sin((step + index) / 2 + phase)))];
}

function createColumns({ step }: { step: number }): [string, ...number[]][] {
    return [createWave({ name: 'cpu', phase: 0, step }), createWave({ name: 'memory', phase: 2, step })];
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-live-updates-example',
    templateUrl: './live-updates-example.component.html',
})
export class LiveUpdatesExampleComponent {
    private step = 0;

    protected chart?: Chart;

    readonly options: ChartOptions = {
        data: {
            columns: createColumns({ step: 0 }),
            type: spline(),
        },
    };

    constructor() {
        const timer = setInterval(() => this.update(), 1000);

        inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }

    update(): void {
        this.step += 1;
        this.chart?.load({ columns: createColumns({ step: this.step }) });
    }
}
