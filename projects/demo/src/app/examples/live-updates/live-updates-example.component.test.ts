import { TestBed } from '@angular/core/testing';

import type { Chart } from 'billboard.js';
import { bb } from 'billboard.js';
import { afterEach, beforeEach, describe, expect, it, type Mock, type MockInstance, vi } from 'vitest';

import { LiveUpdatesExampleComponent } from './live-updates-example.component';

const INTERVAL = 1000;
const SERIES = ['cpu', 'memory'];

interface FakeChart {
    destroy: Mock<() => void>;
    load: Mock<(args: { columns: [string, ...number[]][] }) => void>;
}

describe('LiveUpdatesExampleComponent', () => {
    let chart: FakeChart;
    let generate: MockInstance<typeof bb.generate>;

    beforeEach(() => {
        vi.useFakeTimers();
        chart = { destroy: vi.fn(), load: vi.fn() };
        generate = vi.spyOn(bb, 'generate').mockReturnValue(chart as unknown as Chart);
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    it('loads new data into the same chart every second until the page closes', async () => {
        const fixture = TestBed.createComponent(LiveUpdatesExampleComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const initial = fixture.componentInstance.options.data?.columns;

        vi.advanceTimersByTime(INTERVAL * 2);

        expect(generate).toHaveBeenCalledOnce();
        expect(chart.load).toHaveBeenCalledTimes(2);

        const [[first], [second]] = chart.load.mock.calls;

        expect(initial).toBeDefined();
        expect(first.columns.map(([name]) => name)).toEqual(SERIES);
        expect(first.columns).not.toEqual(initial);
        expect(second.columns).not.toEqual(first.columns);

        fixture.destroy();
        vi.advanceTimersByTime(INTERVAL * 2);

        expect(chart.load).toHaveBeenCalledTimes(2);
    });
});
