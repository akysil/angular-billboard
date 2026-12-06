import { provideHttpClient, withFetch } from '@angular/common/http';
import { type ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';

import { routes } from './app.routes';

/** Hash URLs keep every page reachable on static hosting. */
export const appConfig: ApplicationConfig = {
    providers: [provideZoneChangeDetection(), provideHttpClient(withFetch()), provideRouter(routes, withComponentInputBinding(), withHashLocation())],
};
