import { ChangeDetectionStrategy, Component, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { AngularBillboardComponent } from 'angular-billboard';
import { bar, type ChartOptions } from 'billboard.js';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'app-root',
    templateUrl: './app.component.html',
})
class AppComponent {
    readonly options: ChartOptions = {
        axis: {
            x: {
                categories: ['Jan', 'Feb', 'Mar', 'Apr'],
                type: 'category',
            },
        },
        data: {
            columns: [['Sales', 30, 50, 40, 65]],
            type: bar(),
        },
    };
}

void bootstrapApplication(AppComponent, { providers: [provideZoneChangeDetection()] });
