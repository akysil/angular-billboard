# A template that no component uses

Each class below mentions the template, but none is an Angular component that uses it as its `templateUrl`.

```ts src/app/not-components.ts
import { Component, Directive } from '@angular/core';

// templateUrl: './chart.component.html'
export const options = { templateUrl: './chart.component.html' };
const metadata = { templateUrl: './chart.component.html' };
const templateUrl = './chart.component.html';
const ng = { Component };
declare function Tag(target: unknown): void;

export class Plain {}

@Tag
export class NotCalled {}

@ng.Component({ templateUrl: './chart.component.html' })
export class Qualified {}

@Directive({ templateUrl: './chart.component.html' } as never)
export class OtherDecorator {}

@Component(undefined as never)
export class NoMetadata {}

@Component(metadata)
export class SharedMetadata {}

@Component({ templateUrl })
export class Shorthand {}

@Component({ ['templateUrl']: './chart.component.html' })
export class Computed {}

@Component({ templateUrl: templateUrl })
export class NotALiteral {}
```

```html src/app/chart.component.html
<p>Chart</p>
```
