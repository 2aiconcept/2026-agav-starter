// 1. Importer ApplicationConfig (type de la configuration) et provideBrowserGlobalErrorListeners depuis @angular/core.

// 2. Importer provideRouter, withComponentInputBinding et withRouterConfig depuis @angular/router, ainsi que les routes de app.routes.ts.

export const appConfig: ApplicationConfig = {
  providers: [
    // 3. provideBrowserGlobalErrorListeners : transmet à Angular les erreurs non interceptées du navigateur (ajouté par ng new).

    // 4. provideRouter : déclare le routeur et les routes de l'application, auxquelles on ajoute les deux fonctionnalités suivantes.

    // 5. withComponentInputBinding : les paramètres de route (:id) arrivent directement dans les input() des pages.

    // 6. withRouterConfig avec canceledNavigationResolution: 'computed' : l'URL et l'historique restent cohérents quand une navigation est annulée.
  ],
};
