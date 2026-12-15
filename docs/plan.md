# Mini CRM : plan de réalisation

Étapes dans l'ordre. Chaque étape se déroule selon `docs/methode-pedagogique.md`. Coche une étape à la fin de sa phase code, juste avant le commit, et termine sa phase tests avant de passer à la suivante. Ne commence une étape que lorsque le formateur la lance.

La mention `E2E : <règle>` signale une étape qui termine un parcours de `docs/E2E-TESTING.md` : elle a une phase 3 (tests E2E). À la fin de sa phase 1 ou 2, annonce-le dans la conversation.

1. [x] Créer l'application avec `ng new`.
2. [x] Ajouter `CLAUDE.md` et `docs/` pour l'IA.
3. [x] Ajouter `design/` avec les maquettes et les captures.
4. [x] Déclarer les MCP Angular CLI et Playwright dans `.mcp.json`.
5. [x] Installer Bootstrap.
6. [x] Installer Bootstrap Icons.
7. [x] Créer `shared/icon-component` et `shared/icons-names.ts`.
8. [x] Installer Playwright.
9. [ ] Racine de l'application : `App` renommé en `AppComponent` (template réduit à `<router-outlet />`), `app.config.ts` avec `withComponentInputBinding()` et `canceledNavigationResolution: 'computed'`.
10. [ ] Feature Auth : pages `page-login` et `page-register` (titre seul), `AUTH_ROUTES` chargé en lazy avec `loadChildren`. Sans guard.
11. [ ] Shell et feature Opportunités : `ShellComponent` minimal (`<router-outlet />`), pages liste, création et modification (titre seul, `id` reçu en `input()`), `OPPORTUNITIES_ROUTES` en lazy dans les `children` du shell, redirections `''` et `**` vers `/opportunities`. Sans guard.
12. [ ] ESLint : `ng add angular-eslint`, règle `no-floating-promises`. `ng lint` passe sur tout le code existant.
13. [ ] `eslint-plugin-boundaries` et `eslint-import-resolver-typescript` : les 4 zones et leurs règles d'import, syntaxe v7.
14. À définir.
