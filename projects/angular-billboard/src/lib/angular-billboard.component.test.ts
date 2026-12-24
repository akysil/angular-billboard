import { ChangeDetectionStrategy, Component, NgZone, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { Chart, ChartOptions } from 'billboard.js';
import { bb } from 'billboard.js';
import { beforeEach, describe, expect, it, type Mock, type MockInstance, vi } from 'vitest';

import { AngularBillboardComponent } from './angular-billboard.component';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [AngularBillboardComponent],
    selector: 'angular-test-host',
    template: '<angular-billboard [options]="options()" (chartInit)="charts.push($event)" />',
})
class HostComponent {
    readonly charts: Chart[] = [];
    readonly options = signal<ChartOptions>(first);
}

@Component({
    imports: [AngularBillboardComponent],
    selector: 'angular-test-signal-host',
    template: '<angular-billboard [options]="options" (chartInit)="chart.set($event)" />',
})
class SignalHostComponent {
    readonly chart = signal<Chart | null>(null);
    readonly options = first;
}

const CHANGE_DETECTION_MODES = [
    { name: 'with zone.js', providers: [], zoneless: false },
    { name: 'zoneless', providers: [provideZonelessChangeDetection()], zoneless: true },
];

function chartElement(): HTMLElement {
    return (fixture.nativeElement as HTMLElement).querySelector('angular-billboard')!;
}

async function settle({ zoneless }: { zoneless: boolean }): Promise<void> {
    if (!zoneless) {
        // Change detection runs inside the Angular zone, as it does in an application.
        TestBed.inject(NgZone).run(() => {
            fixture.detectChanges();
            TestBed.flushEffects();
        });
    }

    await fixture.whenStable();
}

let createdInAngularZone: boolean;
let destroy: Mock<() => void>;
let first: ChartOptions;
let fixture: ComponentFixture<HostComponent>;
let generate: MockInstance<typeof bb.generate>;
let host: HostComponent;
let second: ChartOptions;
let third: ChartOptions;

describe(AngularBillboardComponent, () => {
    beforeEach(() => {
        first = { data: { columns: [['data1', 30, 200, 100]] } };
        second = { data: { columns: [['data2', 1, 2, 3]] } };
        third = { data: { columns: [['data3', 4, 5, 6]] } };
        destroy = vi.fn();
        generate = vi.spyOn(bb, 'generate').mockImplementation(() => {
            createdInAngularZone = NgZone.isInAngularZone();

            return { destroy } as unknown as Chart;
        });
    });

    describe.each(CHANGE_DETECTION_MODES)('$name', ({ providers, zoneless }) => {
        beforeEach(async () => {
            TestBed.configureTestingModule({ providers });
            fixture = TestBed.createComponent(HostComponent);
            host = fixture.componentInstance;
            await settle({ zoneless });
        });

        it('creates the chart once after render and emits it', async () => {
            await settle({ zoneless });
            expect(generate).toHaveBeenCalledExactlyOnceWith({ ...first, bindto: chartElement() });
            expect(host.charts).toEqual([generate.mock.results[0].value]);
        });

        it('creates the chart outside the Angular zone', () => {
            expect(createdInAngularZone).toBe(false);
        });

        it('destroys the old chart and creates a new one when options change', async () => {
            const [old] = host.charts;
            host.options.set(second);
            await settle({ zoneless });
            expect(destroy).toHaveBeenCalledOnce();
            expect(destroy.mock.contexts[0]).toBe(old);
            expect(generate).toHaveBeenCalledTimes(2);
            expect(generate).toHaveBeenLastCalledWith({ ...second, bindto: chartElement() });
            expect(host.charts).toHaveLength(2);
        });

        it('creates only the chart for the latest options when they change twice before a render', async () => {
            host.options.set(second);
            fixture.changeDetectorRef.detectChanges();
            host.options.set(third);
            fixture.changeDetectorRef.detectChanges();
            await settle({ zoneless });
            expect(generate).toHaveBeenCalledTimes(2);
            expect(generate).toHaveBeenLastCalledWith({ ...third, bindto: chartElement() });
            expect(host.charts).toHaveLength(2);
        });

        it('renders the host as a block, so billboard.js measures the component itself', () => {
            expect(getComputedStyle(chartElement()).display).toBe('block');
        });

        it('destroys the chart when the component is destroyed', () => {
            fixture.destroy();
            expect(destroy).toHaveBeenCalledOnce();
        });
    });

    it('lets a chartInit handler write signals', async () => {
        const signalFixture = TestBed.createComponent(SignalHostComponent);
        signalFixture.detectChanges();
        TestBed.flushEffects();
        await signalFixture.whenStable();
        expect(signalFixture.componentInstance.chart()).toBe(generate.mock.results[0].value);
    });
});
