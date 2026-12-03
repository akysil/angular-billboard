import type { Chart, ChartOptions } from 'billboard.js';
import { bb } from 'billboard.js';

/** Plain TypeScript with no Angular dependency, so the same class works with every supported Angular version. */
export class ChartController {
    private current: Chart | null = null;
    private element: HTMLElement | null = null;

    get chart(): Chart | null {
        return this.current;
    }

    create(element: HTMLElement, options: ChartOptions): Chart {
        this.destroy();
        this.element = element;
        this.current = bb.generate({ ...options, bindto: element });

        return this.current;
    }

    destroy(): void {
        this.current?.destroy();
        this.current = null;
        this.element = null;
    }

    regenerate(options: ChartOptions): Chart {
        if (!this.element) {
            throw new Error('ChartController: call create() before regenerate().');
        }

        return this.create(this.element, options);
    }
}
