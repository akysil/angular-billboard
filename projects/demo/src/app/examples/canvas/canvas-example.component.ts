import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { canvas, ChartOptions, line } from 'billboard.js/canvas';

const POINTS = 2000;

function createSeries({ name, period }: { name: string; period: number }): [string, ...number[]] {
    return [name, ...Array.from({ length: POINTS }, (_, index) => Math.round(100 * Math.sin(index / period) + 20 * Math.sin(index / 3)))];
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-canvas-example',
    templateUrl: './canvas-example.component.html',
})
export class CanvasExampleComponent {
    readonly options: ChartOptions = {
        data: {
            columns: [createSeries({ name: 'north', period: 50 }), createSeries({ name: 'south', period: 80 }), createSeries({ name: 'west', period: 120 })],
            type: line(),
        },
        point: {
            show: false,
        },
        render: {
            mode: canvas(),
        },
    };
}
