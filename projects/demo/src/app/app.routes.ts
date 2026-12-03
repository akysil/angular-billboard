import type { Routes } from '@angular/router';

import { ExamplePageComponent } from './example-page/example-page.component';
import { EXAMPLES } from './examples';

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
