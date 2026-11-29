import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { AngularBillboardComponent } from 'angular-billboard';
import { type ChartOptions, donut, pie } from 'billboard.js';

const COLUMNS: [string, number][] = [
    ['chrome', 64],
    ['safari', 19],
    ['edge', 5],
    ['firefox', 3],
];

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-pie-donut-example',
    standalone: true,
    templateUrl: './pie-donut-example.component.html',
})
export class PieDonutExampleComponent {
    readonly donut = signal(false);

    readonly options = computed<ChartOptions>(() =>
        this.donut() ? { data: { columns: COLUMNS, type: donut() }, donut: { title: 'Browsers' } } : { data: { columns: COLUMNS, type: pie() } },
    );
}
