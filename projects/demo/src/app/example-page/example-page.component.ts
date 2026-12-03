import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, type Type } from '@angular/core';

import type { Example } from '../examples';
import { SourceCodeComponent } from '../source-code/source-code.component';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgComponentOutlet, SourceCodeComponent],
    selector: 'app-example-page',
    standalone: true,
    styleUrl: './example-page.component.css',
    templateUrl: './example-page.component.html',
})
export class ExamplePageComponent {
    /** Bound from the route resolver. */
    readonly component = input.required<Type<unknown>>();

    /** Bound from the route data. */
    readonly example = input.required<Example>();
}
