import { ChangeDetectionStrategy, Component } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { type Chart, type ChartOptions, line, zoom } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-zoom-example',
    standalone: true,
    templateUrl: './zoom-example.component.html',
})
export class ZoomExampleComponent {
    protected chart?: Chart;

    readonly options: ChartOptions = {
        data: {
            columns: [['sample', ...Array.from({ length: 60 }, (_, index) => Math.round(200 + 150 * Math.sin(index / 4) + 50 * Math.cos(index)))]],
            type: line(),
        },
        zoom: {
            enabled: zoom(),
        },
    };

    reset(): void {
        this.chart?.unzoom();
    }
}
