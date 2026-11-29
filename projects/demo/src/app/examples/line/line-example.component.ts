import { ChangeDetectionStrategy, Component } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { type ChartOptions, line } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-line-example',
    standalone: true,
    templateUrl: './line-example.component.html',
})
export class LineExampleComponent {
    readonly options: ChartOptions = {
        data: {
            columns: [
                ['data1', 30, 200, 100, 400, 150, 250],
                ['data2', 50, 20, 10, 40, 15, 25],
            ],
            type: line(),
        },
    };
}
