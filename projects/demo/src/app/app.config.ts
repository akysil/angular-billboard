import { provideHttpClient, withFetch } from '@angular/common/http';
import type { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';

import { routes } from './app.routes';

/**
 * Providers of the demo application. Hash URLs keep every page reachable on static hosting.
 */
export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(withFetch()), provideRouter(routes, withComponentInputBinding(), withHashLocation())],
};
