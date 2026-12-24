import type { Type } from '@angular/core';

export interface Example {
    description: string;
    /** Relative to `examples/`. */
    files: string[];
    load: () => Promise<Type<unknown>>;
    path: string;
    title: string;
    upstream: string;
}
