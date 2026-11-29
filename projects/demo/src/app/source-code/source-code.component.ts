import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

import { catchError, forkJoin, map, type Observable, of, switchMap } from 'rxjs';

/**
 * A source file shown on an example page.
 */
export interface SourceFile {
    /** The file contents, or `null` when the file could not be loaded. */
    code: null | string;
    /** The path of the file, relative to `examples/`. */
    path: string;
}

/**
 * Shows the source files of an example, fetched from the copies the build puts in `examples/`.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'app-source-code',
    standalone: true,
    styleUrl: './source-code.component.css',
    templateUrl: './source-code.component.html',
})
export class SourceCodeComponent {
    private readonly http = inject(HttpClient);

    /**
     * Paths of the files to show, relative to `examples/`.
     */
    readonly files = input.required<string[]>();

    readonly sources = toSignal(toObservable(this.files).pipe(switchMap((paths) => forkJoin(paths.map((path) => this.load(path))))), { initialValue: [] });

    /** Loads one file. A failed request only marks that file as unavailable, so the other files still show. */
    private load(path: string): Observable<SourceFile> {
        return this.http.get(`examples/${path}`, { responseType: 'text' }).pipe(
            map((code): SourceFile => ({ code, path })),
            catchError(() => of<SourceFile>({ code: null, path })),
        );
    }
}
