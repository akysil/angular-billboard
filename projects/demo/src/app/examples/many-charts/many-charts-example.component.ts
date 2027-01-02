import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AngularBillboardComponent } from 'angular-billboard';
import { area, ChartOptions } from 'billboard.js';

const CHARTS = 12;

function createSparkline({ chart }: { chart: number }): ChartOptions {
    return {
        axis: {
            x: { show: false },
            y: { show: false },
        },
        data: {
            columns: [[`series${chart + 1}`, ...Array.from({ length: 20 }, (_, index) => Math.round(50 + 40 * Math.sin((index + chart * 3) / 3)))]],
            type: area(),
        },
        legend: {
            show: false,
        },
        size: {
            height: 120,
        },
    };
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-many-charts-example',
    styleUrl: './many-charts-example.component.css',
    templateUrl: './many-charts-example.component.html',
})
export class ManyChartsExampleComponent {
    readonly charts = Array.from({ length: CHARTS }, (_, chart) => createSparkline({ chart }));
}
