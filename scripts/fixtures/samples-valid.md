# Valid samples

```bash
npm install
```

```ts src/app/greeting.component.ts
import { Component } from '@angular/core';

@Component({
    selector: 'app-greeting',
    standalone: true,
    templateUrl: './greeting.component.html',
})
export class GreetingComponent {
    readonly name = 'billboard.js';
}
```

```html src/app/greeting.component.html
<p>Hello, {{ name }}</p>
```
