import type { Routes } from '@angular/router';

import { DATA } from './DATA';
import { ExamplePageComponent } from './example-page';

const { EXAMPLES } = DATA;

export const routes: Routes = [
    ...EXAMPLES.map((example) => ({
        component: ExamplePageComponent,
        data: { example },
        path: example.path,
        resolve: { component: example.load },
        title: `${example.title} · angular-billboard demo`,
    })),
    { path: '**', redirectTo: EXAMPLES[0].path },
];
