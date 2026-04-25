import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withExperimentalAutoCleanupInjectors } from '@angular/router';

import { routes } from './app.routes';
import { provideStellar, withHttpTrafficMonitoring, withNgrxSignalStoreTools, withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withExperimentalAutoCleanupInjectors()),
    provideHttpClient(),
    provideStellar(withNgrxSignalStoreTools(), withHttpTrafficMonitoring())
  ]
};
