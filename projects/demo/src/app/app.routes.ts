import type { Routes } from '@angular/router';

import { ExamplePageComponent } from './example-page/example-page.component';
import { EXAMPLES } from './examples';

/**
 * One route per example. Each loads its example component lazily, and the example page shows it. Unknown paths go to the first example.
 */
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
