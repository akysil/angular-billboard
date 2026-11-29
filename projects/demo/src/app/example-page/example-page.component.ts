import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, type Type } from '@angular/core';

import type { Example } from '../examples';
import { SourceCodeComponent } from '../source-code/source-code.component';

/**
 * Shows one example: its live chart next to its source, with a link to the matching billboard.js example.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgComponentOutlet, SourceCodeComponent],
    selector: 'app-example-page',
    standalone: true,
    styleUrl: './example-page.component.css',
    templateUrl: './example-page.component.html',
})
export class ExamplePageComponent {
    /**
     * The component that renders the example, bound from the route resolver.
     */
    readonly component = input.required<Type<unknown>>();

    /**
     * The example to show, bound from the route data.
     */
    readonly example = input.required<Example>();
}
