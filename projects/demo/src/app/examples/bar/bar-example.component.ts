import { ChangeDetectionStrategy, Component } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { bar, type ChartOptions } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-bar-example',
    standalone: true,
    templateUrl: './bar-example.component.html',
})
export class BarExampleComponent {
    readonly options: ChartOptions = {
        bar: {
            width: {
                ratio: 0.5,
            },
        },
        data: {
            columns: [
                ['data1', 30, 200, 100, 400, 150, 250],
                ['data2', 130, 100, 140, 200, 150, 50],
            ],
            type: bar(),
        },
    };
}
