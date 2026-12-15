import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
// 1. Importer withComponentInputBinding et withRouterConfig depuis @angular/router.

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // provideBrowserGlobalErrorListeners : transmet à Angular les erreurs non interceptées du navigateur (ajouté par ng new).
    provideBrowserGlobalErrorListeners(),
    // provideRouter : déclare le routeur et les routes de l'application ; on lui ajoute deux fonctionnalités.
    provideRouter(
      routes,
      // 2. withComponentInputBinding : les paramètres de route (:id) arrivent directement dans les input() des pages.

      // 3. withRouterConfig avec canceledNavigationResolution: 'computed' : l'URL et l'historique restent cohérents quand une navigation est annulée.
    ),
  ],
};
