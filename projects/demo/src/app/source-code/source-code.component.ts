import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

import { catchError, forkJoin, map, type Observable, of, switchMap } from 'rxjs';

export interface SourceFile {
    /** `null` when the file could not be loaded. */
    code: null | string;
    /** Relative to `examples/`. */
    path: string;
}

/** Fetches the copies of the example sources that the build puts in `examples/`. */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'app-source-code',
    standalone: true,
    styleUrl: './source-code.component.css',
    templateUrl: './source-code.component.html',
})
export class SourceCodeComponent {
    private readonly http = inject(HttpClient);

    /** Relative to `examples/`. */
    readonly files = input.required<string[]>();

    readonly sources = toSignal(toObservable(this.files).pipe(switchMap((paths) => forkJoin(paths.map((path) => this.load(path))))), { initialValue: [] });

    /** A failed request only marks its file as unavailable, so the other files still show. */
    private load(path: string): Observable<SourceFile> {
        return this.http.get(`examples/${path}`, { responseType: 'text' }).pipe(
            map((code): SourceFile => ({ code, path })),
            catchError(() => of<SourceFile>({ code: null, path })),
        );
    }
}
