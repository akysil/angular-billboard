import { ChangeDetectionStrategy, Component } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { canvas, type ChartOptions, line } from 'billboard.js/canvas';

const POINTS = 2000;

function series(name: string, period: number): [string, ...number[]] {
    return [name, ...Array.from({ length: POINTS }, (_, index) => Math.round(100 * Math.sin(index / period) + 20 * Math.sin(index / 3)))];
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-canvas-example',
    standalone: true,
    templateUrl: './canvas-example.component.html',
})
export class CanvasExampleComponent {
    readonly options: ChartOptions = {
        data: {
            columns: [series('north', 50), series('south', 80), series('west', 120)],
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
