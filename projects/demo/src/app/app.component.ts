import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, VERSION } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { version } from '../../../angular-billboard/package.json';

import { EXAMPLES } from './examples';

/**
 * Root component of the demo application: the versions it runs and navigation between the examples.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AsyncPipe, RouterLink, RouterLinkActive, RouterOutlet],
    selector: 'app-root',
    standalone: true,
    styleUrl: './app.component.css',
    templateUrl: './app.component.html',
})
export class AppComponent {
    readonly examples = EXAMPLES;
    readonly versions = {
        angular: VERSION.full,
        angularBillboard: version,
        // Loaded like the examples load billboard.js, so it stays out of the initial bundle.
        billboard: import('billboard.js').then(({ bb }) => bb.version),
    };
}
