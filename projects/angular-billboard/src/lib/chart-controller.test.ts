import type { Chart, ChartOptions } from 'billboard.js';
import { bb } from 'billboard.js';
import { beforeEach, describe, expect, it, type Mock, type MockInstance, vi } from 'vitest';

import { ChartController } from './chart-controller';

let controller: ChartController;
let destroy: Mock<() => void>;
let element: HTMLElement;
let generate: MockInstance<typeof bb.generate>;
let options: ChartOptions;

describe(ChartController, () => {
    beforeEach(() => {
        controller = new ChartController();
        element = document.createElement('div');
        destroy = vi.fn();
        generate = vi.spyOn(bb, 'generate').mockImplementation(() => ({ destroy }) as unknown as Chart);
        options = { data: { columns: [['data1', 30, 200, 100]] } };
    });

    it('creates a chart bound to the element', () => {
        const chart = controller.create({ element, options });
        expect(generate).toHaveBeenCalledExactlyOnceWith({ ...options, bindto: element });
        expect(chart).toBe(generate.mock.results[0].value);
    });

    it('binds to the given element even when options set bindto', () => {
        controller.create({ element, options: { ...options, bindto: '#elsewhere' } });
        expect(generate.mock.calls[0][0].bindto).toBe(element);
    });

    it('does not mutate the options it is given', () => {
        const original = structuredClone(options);
        controller.create({ element, options });
        expect(options).toEqual(original);
    });

    it('destroys the previous chart when create is called again', () => {
        const first = controller.create({ element, options });
        controller.create({ element, options });
        expect(destroy).toHaveBeenCalledOnce();
        expect(destroy.mock.contexts[0]).toBe(first);
    });

    it('destroys the chart', () => {
        controller.create({ element, options });
        controller.destroy();
        expect(destroy).toHaveBeenCalledOnce();
    });

    it('is safe to destroy twice', () => {
        controller.create({ element, options });
        controller.destroy();
        expect(() => controller.destroy()).not.toThrow();
        expect(destroy).toHaveBeenCalledOnce();
    });

    it('is safe to destroy before create', () => {
        expect(() => controller.destroy()).not.toThrow();
    });
});
