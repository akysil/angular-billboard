import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { EXAMPLES } from './examples';

/**
 * Root component of the demo application: navigation between the examples.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, RouterLinkActive, RouterOutlet],
    selector: 'app-root',
    standalone: true,
    styleUrl: './app.component.css',
    templateUrl: './app.component.html',
})
export class AppComponent {
    readonly examples = EXAMPLES;
}
