import type { Routes } from '@angular/router';

import { ChartPageComponent } from './chart-page.component';

export const routes: Routes = [
    { component: ChartPageComponent, path: '' },
    { children: [], path: 'away' },
];
