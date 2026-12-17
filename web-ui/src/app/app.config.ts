import { ApplicationConfig, InjectionToken, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const GATEWAY_URL = new InjectionToken<string>('GATEWAY_URL');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),
    { provide: GATEWAY_URL, useValue: 'http://localhost:8085' },
  ],
};