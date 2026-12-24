import type { Chart, ChartOptions } from 'billboard.js';
import { bb } from 'billboard.js';

/** Plain TypeScript with no Angular dependency, so the same class works with every supported Angular version. */
export class ChartController {
    private current: Chart | null = null;

    create({ element, options }: { element: HTMLElement; options: ChartOptions }): Chart {
        this.destroy();
        this.current = bb.generate({ ...options, bindto: element });

        return this.current;
    }

    destroy(): void {
        this.current?.destroy();
        this.current = null;
    }
}
