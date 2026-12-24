import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { canvas, type ChartOptions, line } from 'billboard.js/canvas';

const POINTS = 2000;

function series({ name, period }: { name: string; period: number }): [string, ...number[]] {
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
            columns: [series({ name: 'north', period: 50 }), series({ name: 'south', period: 80 }), series({ name: 'west', period: 120 })],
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
