# Mini CRM : specs techniques

Référence technique du projet. Elle fixe la stack, l'arborescence, les conventions de nommage, les règles Angular, les routes, la session, les données, le contrat de chaque composant et l'interface. Elle ne justifie pas les choix : les décisions, leurs raisons et leurs pièges sont dans `docs/architecture.md`. Quand ce fichier et ton habitude diffèrent, applique ce fichier.

Fichiers liés :
- `docs/specs-fonctionnelles.md` : ce que voit et fait l'utilisateur. Règles `COM-xx`, `AUTH-xx`, `OPP-xx`.
- `docs/architecture.md` : flux de données, 19 décisions d'architecture, leurs raisons et leurs pièges.
- `docs/TESTING.md` : consignes pour les tests unitaires et d'intégration (Vitest).
- `docs/E2E-TESTING.md` : consignes pour les tests end-to-end (Playwright).
- `design/maquettes/*.html` et `design/captures/*.png` : rendu attendu de chaque écran.

## 1. Stack

| Outil | Paquet npm | Version | Usage |
| --- | --- | --- | --- |
| Angular | `@angular/core`, `@angular/cli`, `@angular/build` | 22 | Standalone, zoneless |
| NgRx Signals | `@ngrx/signals` | compatible Angular 22 | `signalStore`, `rxMethod`, `tapResponse` |
| RxJS | `rxjs` | fournie avec Angular | Appels HTTP et `rxMethod` uniquement |
| Vitest | `vitest` | 5 | Lancé par `ng test` (`@angular/build:unit-test`) |
| Playwright | `@playwright/test` | 1.65 | Tests E2E, dans `e2e/` |
| Bootstrap | `bootstrap` | 5.3 | Toute la mise en forme |
| Bootstrap Icons | `bootstrap-icons` | dernière version | Feuille de style déclarée dans `styles` d'`angular.json`, utilisée uniquement via `IconComponent` |
| ESLint | `eslint`, `angular-eslint` | 10 et 22 | Lint |
| Règles d'import | `eslint-plugin-boundaries`, `eslint-import-resolver-typescript` | 7.4 | Dépendances entre zones |

- **API** : `https://mini-crm-api-jwt-production.up.railway.app/api`, et `http://localhost:8080/api` en local. L'adresse est déclarée dans `environment.apiUrl`, avec le suffixe `/api`. Le Swagger est sur `/api-docs`, à la racine du serveur. L'API Railway est une API de formation : elle sert aussi d'environnement de recette pour les tests E2E (voir `docs/E2E-TESTING.md`).
- **Locale** : `fr-FR`, avec `LOCALE_ID` et `registerLocaleData(localeFr)`, pour les montants et les dates.
- **Polices** : polices système, pile par défaut de Bootstrap. N'en charge aucune.

## 2. Arborescence

```text
CLAUDE.md
docs/                 specs-fonctionnelles.md, specs-techniques.md, architecture.md, TESTING.md, E2E-TESTING.md,
                      plan.md, methode-pedagogique.md (pour Claude Code)
documentation/        documentation-technique.md (pour les développeurs, complétée à chaque étape)
design/maquettes/     maquettes HTML (référence visuelle, ne pas copier leur CSS)
design/captures/      captures d'écran des maquettes
e2e/                  tests Playwright (voir docs/E2E-TESTING.md)
src/
├── environments/environment.ts, environment.development.ts
├── theme.css
├── testing/          fabriques *-factory.ts, faux services, normalizeSpaces()
└── app/
    ├── app-component.ts (.html, .css, .spec)
    ├── app.config.ts
    ├── app.routes.ts
    ├── core/
    │   ├── auth/
    │   │   ├── auth-api-service.ts
    │   │   ├── session-service.ts
    │   │   ├── auth-interceptor.ts
    │   │   ├── auth-guard.ts
    │   │   ├── guest-guard.ts
    │   │   └── auth-model.ts
    │   └── layout/
    │       ├── shell-component.ts (.html, .css, .spec)
    │       ├── header-component.ts (…)
    │       ├── nav-component.ts (…)
    │       ├── user-connected-component.ts (…)
    │       ├── layout-1-component.ts (…)
    │       └── layout-2-component.ts (…)
    ├── shared/
    │   ├── top-section-title-component.ts (…)
    │   ├── top-section-return-component.ts (…)
    │   ├── confirm-dialog-component.ts (…)
    │   ├── confirm-dialog-service.ts
    │   ├── icon-component.ts (…)
    │   ├── icons-names.ts
    │   └── phone-pipe.ts
    ├── data-access/
    │   ├── opportunities/  opportunity-model.ts, opportunity-api-service.ts
    │   ├── contacts/       contact-model.ts, contact-api-service.ts
    │   └── companies/      company-model.ts, company-api-service.ts
    └── features/
        ├── auth/
        │   ├── auth.routes.ts
        │   ├── auth-presentation-component.ts (…)
        │   ├── page-login-component.ts (…)
        │   └── page-register-component.ts (…)
        ├── opportunities/
        │   ├── opportunities.routes.ts
        │   ├── opportunities-store.ts
        │   ├── opportunities-view-model.ts
        │   ├── format-rows-util.ts
        │   ├── compute-stats-util.ts
        │   ├── status-classes-util.ts
        │   ├── status-label-pipe.ts
        │   ├── unsaved-changes-guard.ts
        │   ├── page-opportunity-list-component.ts (…)
        │   ├── page-opportunity-create-component.ts (…)
        │   ├── page-opportunity-edit-component.ts (…)
        │   ├── card-status-stats-component.ts (…)
        │   ├── table-opportunities-component.ts (…)
        │   ├── form-opportunity-component.ts (…)
        │   └── card-opportunity-summary-component.ts (…)
        └── contacts/       (TP de fin de formation, même structure)
```

Dans cet arbre, `(…)` signifie que le composant a aussi ses fichiers `.html`, `.css` et `.spec.ts`. Aucun sous-dossier par type de fichier (`components/`, `services/`, etc.).

### Zones

| Zone | Rôle | Contient |
| --- | --- | --- |
| `core/` | Transverse, une seule instance pour toute l'application | Authentification, layout |
| `shared/` | Réutilisable partout, sans aucune notion métier | Composants d'UI génériques, services et pipes génériques |
| `data-access/` | Accès à l'API, un dossier par entité, sans état | Modèles de l'API, services `XxxApiService` |
| `features/` | Une feature = un dossier autonome, chargé en lazy | Routes, store, pages, composants, fonctions utilitaires (`-util.ts`) |

### Règles d'import entre zones

Les imports ne vont que vers le bas. Une zone peut toujours importer ses propres fichiers.

| Zone | Peut importer | Interdit |
| --- | --- | --- |
| `core/` | `shared/` | `data-access/`, `features/` |
| `shared/` | rien de l'application | `core/`, `data-access/`, `features/` |
| `data-access/` | `core/` | `shared/`, `features/` |
| `features/<x>/` | `core/`, `shared/`, `data-access/` | une autre feature |

Ces règles sont vérifiées par `eslint-plugin-boundaries` (section 11).

## 3. Conventions de nommage

Ces conventions s'ajoutent à celles du CLI Angular, qui restent valables.

- **Langue.**
  - Tout le code est en anglais : dossiers, fichiers, sélecteurs, fonctions, variables, signals, inputs, outputs, slots, constantes, types, routes et URL de l'application.
  - Exceptions en français :
    - les textes affichés ;
    - les champs de l'API, que les modèles de `data-access/` reprennent tels quels (`titre`, `montant`, `statut`, `entreprise_id`, `contact_id`) ;
    - les chemins de l'API (`/opportunites`).
- **Casse.** Fichiers et dossiers en kebab-case. Classes, interfaces et types en PascalCase, sans préfixe `I`. Fonctions, variables, signals, inputs et outputs en camelCase. Le nom de classe reprend le nom du fichier : `page-login-component.ts` → `PageLoginComponent`, `layout-2-component.ts` → `Layout2Component`.
- **Suffixes de fichiers**, de la forme `<sujet>-<rôle>.ts` :

  | Suffixe | Pour |
  | --- | --- |
  | `-component` | tout composant, classe `XxxComponent` |
  | `-service` | tout service, classe `XxxService` |
  | `-api-service` | service HTTP d'une ressource, classe `XxxApiService` |
  | `-model` | types d'une ressource |
  | `-store` | SignalStore, constante `XxxStore` |
  | `-view-model` | types d'affichage d'une feature |
  | `-util` | fonctions pures ou constantes |
  | `-guard` | guard fonctionnel, constante `xxxGuard` |
  | `-interceptor` | intercepteur fonctionnel, constante `xxxInterceptor` |
  | `-pipe` | pipe, classe `XxxPipe`, nom du pipe en camelCase (`statusLabel`) |
  | `-factory` | fabriques de données de test, dans `src/testing/` |
  | `-page` | page object Playwright, dans `e2e/pages/`, classe `XxxPage` |

  Exception validée : `shared/icons-names.ts` (constante `ICONS` et type `IconName`) garde ce nom.

  Les fichiers de configuration gardent le point : `app.config.ts`, `*.routes.ts`. Les suffixes `-component` et `-service` sont un écart volontaire au CLI v20+. Génère avec `ng g c <chemin>/<nom>-component --flat --selector app-<nom> --skip-tests` et `ng g s <chemin>/<nom>-service --skip-tests` : les specs sont créées à la main, en phase 2 de chaque étape (`docs/methode-pedagogique.md`).
- **Singulier ou pluriel.** Le sujet est au singulier pour une ressource (`opportunity-model.ts`) et au pluriel pour une feature ou une collection (`opportunities-store.ts`).
- **Préfixes de composants.**
  - `page-` : composant routé. Il n'est utilisé que pour les routes.
  - `card-`, `table-`, `form-` : composants de présentation d'une feature.
  - `layout-` : layouts à `ng-content`.
  - `top-section-` : en-têtes de vue.
  - Sans préfixe : cadre de l'application et briques génériques (`shell`, `header`, `nav`, `user-connected`, `icon`, `confirm-dialog`).
- **Nom d'une page** : `page-` + ressource + action (`page-opportunity-list`, `page-opportunity-create`, `page-opportunity-edit`), ou l'action seule pour l'authentification (`page-login`, `page-register`).
- **Sélecteur** : `app-` + nom du fichier sans `-component`.
- **Fonctions.** Le nom commence par un verbe et dit à lui seul ce que fait la fonction. Pas de nom générique comme `handle`, `process` ou `data`.

  | Verbe | Où | Sens |
  | --- | --- | --- |
  | `getAll`, `getById`, `create`, `update`, `delete` | service API | verbes HTTP |
  | `load`, `add`, `update`, `remove` | store | actions de l'utilisateur |
  | `format…` | `-util` | transformer des données pour l'affichage |
  | `compute…` | `-util` | calculer une valeur dérivée |
  | verbe de l'intention | page | gestionnaire d'événement d'un template, par exemple `saveOpportunity()` ou `confirmDelete()` |

- **Autres noms.**
  - Booléens : préfixe `is`, `has` ou `can`.
  - Signals : nom de leur contenu.
  - Outputs : nom de l'événement, sans `on`.
  - Constantes : en `UPPER_SNAKE_CASE` (`ICONS`, `STATUS_CLASSES`, `OPPORTUNITY_STATUS`, `AUTH_ROUTES`).
  - Variantes de forme : deux composants plutôt qu'un input d'option. Un input porte du contenu, jamais une forme.

## 4. Règles Angular

| Sujet | Règle |
| --- | --- |
| État | `signal()`. Toute donnée dérivée passe par `computed()`. Une valeur modifiable qui se réinitialise avec sa source passe par `linkedSignal()`. Pas de `BehaviorSubject` pour l'état. |
| Entrées et sorties | `input()` / `input.required()`, `output()`, `model()`. Pas de `@Input` / `@Output`. |
| Templates | `@if`, `@for` (avec `track`), `@switch`. Pas de `*ngIf` / `*ngFor`. |
| Injection | `inject()`, jamais par le constructeur. |
| Chargement par identifiant | `rxResource({ params: () => this.id(), stream: ({ params: id }) => api.getById(id) })`. |
| État de feature | `signalStore` fourni dans les `providers` de la route de la feature, jamais `providedIn: 'root'`. |
| Formulaires | Signal Forms, champs liés avec `[formField]`. |
| RxJS | Seulement pour les appels HTTP et les `rxMethod` : `forkJoin`, `switchMap`, `concatMap`, `catchError`. |
| Routage | `provideRouter(routes, withComponentInputBinding(), withRouterConfig({ canceledNavigationResolution: 'computed' }))`. Les paramètres de route arrivent en `input()`. Les guards sont fonctionnels et renvoient un `UrlTree` pour rediriger. Les features se chargent avec `loadChildren`. |
| Statuts | Objet `as const` et type union, pas d'`enum`. |
| Logique | Fonctions pures dans les fichiers `-util.ts`, appelées par des `computed`. Un pipe sert seulement à mettre en forme une valeur pour l'affichage. |
| `ng-content` | Le contenu projeté est toujours instancié. Pour un contenu conditionnel, utilise `ng-template` et `ngTemplateOutlet`. |

## 5. Routes

`app-component.html` contient seulement `<router-outlet />` et `<app-confirm-dialog />`. La zone connectée passe par `ShellComponent`. La zone publique n'a pas d'en-tête.

| Chemin | Composant | Guards | Mise en page |
| --- | --- | --- | --- |
| `/` | redirection vers `/opportunities` | — | — |
| `/login` | `PageLoginComponent` | `guestGuard`, sur la route parente des routes d'auth | `layout-1` |
| `/register` | `PageRegisterComponent` | `guestGuard`, sur la route parente | `layout-1` |
| `/opportunities` | `PageOpportunityListComponent` | `authGuard`, sur la route du shell | pleine largeur |
| `/opportunities/new` | `PageOpportunityCreateComponent` | `authGuard` (hérité du shell), `canDeactivate: [unsavedChangesGuard]` | `layout-2` |
| `/opportunities/:id/edit` | `PageOpportunityEditComponent` | `authGuard` (hérité du shell), `canDeactivate: [unsavedChangesGuard]` | `layout-2` |
| `**` | redirection vers `/opportunities` | — | — |

- `AUTH_ROUTES` est déclaré dans `features/auth/auth.routes.ts`.
- `OPPORTUNITIES_ROUTES` est déclaré dans `features/opportunities/opportunities.routes.ts`. Sa route parente fournit `OpportunitiesStore`.
- Une nouvelle feature s'ajoute dans les `children` de la route du shell.

## 6. Session, authentification, HTTP (`core/auth/`)

| Élément | Contrat |
| --- | --- |
| `AuthApiService` | Sans état. `register(input)` → `POST /auth/register` (`email`, `password` de 6 caractères minimum, `nom`, `prenom`). `login(credentials)` → `POST /auth/login`. `getProfile()` → `GET /auth/profile`. Chaque méthode renvoie un `Observable`. |
| `SessionService` (`providedIn: 'root'`) | Signals `token` et `user`, `computed` `isLoggedIn`. `start(token, user)` enregistre la session, `logout()` l'efface. Au démarrage, il relit la session dans le `localStorage` (AUTH-04). |
| `localStorage` | Clés `mini-crm.token` et `mini-crm.user` (JSON). Écrites par `start()`, effacées par `logout()`. Seul `SessionService` y accède. |
| `auth-model.ts` | `RegisterInput`, `LoginInput`, `AuthResponse`, `UserProfile` |
| `authInterceptor` | Ajoute `Authorization: Bearer <token>` aux requêtes vers `environment.apiUrl` quand un token existe. Il est enregistré avec `provideHttpClient(withInterceptors([authInterceptor]))`. |
| `authGuard` | `CanActivateFn`. Non connecté → `UrlTree` vers `/login`. |
| `guestGuard` | `CanActivateFn`. Connecté → `UrlTree` vers `/opportunities`. Posé une seule fois, sur la route parente de `/login` et `/register`. |

- **Inscription (AUTH-01).**
  - Si `POST /auth/register` renvoie un token, la page appelle `session.start(token, user)`. Sinon, elle enchaîne `login()` avec les mêmes identifiants, puis `session.start()`.
  - Le Swagger indique que `POST /auth/register` renvoie `201` avec `{ token, user }` (`AuthResponse`), comme `POST /auth/login` : en pratique, c'est la première branche qui s'applique.
  - Ensuite, navigue vers `/opportunities`.
  - Un `400` signifie « Cet e-mail est déjà utilisé. ». L'API renvoie aussi `400` pour un champ manquant, mais le formulaire bloque ce cas avant l'envoi.
- **Connexion (AUTH-02).** Des identifiants invalides donnent un `401` : affiche « E-mail ou mot de passe incorrect. ».
- **Déconnexion (AUTH-05).** `HeaderComponent` appelle `session.logout()`, puis navigue vers `/login`.

## 7. Données

### Services API et modèles (`data-access/`)

Les services API sont sans état et renvoient des `Observable`. Les noms de types sont en anglais, les champs gardent les noms de l'API.

| Fichier | Contenu |
| --- | --- |
| `opportunity-model.ts` | `Opportunity` : `id`, `titre`, `description`, `montant`, `statut`, `contact_id`, `entreprise_id` (les deux derniers peuvent valoir `null`). `OpportunityInput` : les mêmes champs, sans `id`. `OPPORTUNITY_STATUS = { Prospect: 'Prospect', InProgress: 'En cours', Won: 'Gagne', Lost: 'Perdu' } as const`, et le type `OpportunityStatus` qui en découle. Pas d'`enum`. |
| `opportunity-api-service.ts` | `getAll()`, `getById(id)`, `create(input)`, `update(id, input)`, `delete(id)`, sur `/opportunites` |
| `company-model.ts`, `company-api-service.ts` | `Company`, `getAll()` sur `/entreprises`. Les champs suivent le Swagger. |
| `contact-model.ts`, `contact-api-service.ts` | `Contact` (avec `entreprise_id`), `getAll()` sur `/contacts`. Les champs suivent le Swagger. |

### Store (`opportunities-store.ts`)

| Partie | Contrat |
| --- | --- |
| État | `opportunities`, `companies`, `contacts` (données brutes), `isLoading`, `error` |
| `computed` | `rows = formatRows(opportunities, companies, contacts)` et `stats = computeStats(opportunities)` |
| `load()` | `rxMethod` qui fait un `forkJoin` des trois API. Si `companies` ou `contacts` échoue, on récupère `[]` avec `catchError(() => of([]))`. Si `opportunities` échoue, `error` est rempli (OPP-01). |
| `add(input)`, `update(id, input)` | Appellent l'API, puis ajoutent ou remplacent l'élément dans `opportunities`. Renvoient une `Promise`, que la page attend avant de naviguer. |
| `remove(id)` | `rxMethod` avec `concatMap`. En cas de succès, retire l'opportunité ; sinon, remplit `error` (OPP-04). |
| Hooks | `withHooks({ onInit: store => store.load() })` |

Ne modifie que `opportunities` : `rows` et `stats` se recalculent seuls.

### Mise en forme (`features/opportunities/`)

| Fichier | Contrat |
| --- | --- |
| `opportunities-view-model.ts` | `OpportunityRow` (opportunité avec les noms du client et du contact), `OpportunitiesStats` (`count`, `total`, `byStatus`, indexé par la valeur de statut de l'API : `byStatus.Gagne`), `StatusStats` (`count`, `total`, part du nombre total). Les champs des modèles de vue sont en anglais (`title`, `company`, `contact`…), contrairement aux modèles de `data-access/`. |
| `format-rows-util.ts` | `formatRows()` : remplace `entreprise_id` et `contact_id` par les noms, via des `Map` par `id`. Un nom absent devient `'—'`. |
| `compute-stats-util.ts` | `computeStats()` : nombre et total, globaux et par statut |
| `status-classes-util.ts` | `STATUS_CLASSES` : `Record<OpportunityStatus, string>` (section 9). Utilisée par `table-opportunities`, `card-status-stats` et `card-opportunity-summary`. |
| `status-label-pipe.ts` | Pipe `statusLabel` : affiche `'Gagne'` en « Gagné ». La valeur envoyée à l'API reste `'Gagne'`. |

Les montants s'affichent avec `currency:'EUR':'symbol':'1.0-0'` (COM-02). Le pipe `phone` de `shared/` est réservé à la feature Contacts.

## 8. Composants

Une page (`page-`) est intelligente : elle injecte le store ou les services et passe les données aux composants de présentation. Les composants de présentation n'injectent rien de métier.

Crée un composant s'il est réutilisé ou s'il a sa propre responsabilité. N'en crée pas pour un simple habillage CSS.

### Pages

| Composant | Injecte | Contenu |
| --- | --- | --- |
| `PageLoginComponent` | `AuthApiService`, `SessionService`, `Router` | `<app-layout-1>` : `auth-presentation` en `[main]`, formulaire Signal Forms dans une `card` en `[aside]`. Message d'erreur AUTH-02. |
| `PageRegisterComponent` | idem | Même structure, formulaire d'inscription (AUTH-01) |
| `PageOpportunityListComponent` | `OpportunitiesStore`, `ConfirmDialogService` | `top-section-title`, `card-status-stats`, `table-opportunities`. États chargement, vide et erreur (OPP-01). Sur `remove`, demande `confirm()` puis appelle `store.remove()` (OPP-04). |
| `PageOpportunityCreateComponent` | `OpportunitiesStore`, `Router` | `top-section-return`, avec le bandeau dans `[actions]`. `<app-layout-2>` : `form-opportunity` en `[main]`, encadré « À savoir » (card Bootstrap dans le template) en `[aside]`. |
| `PageOpportunityEditComponent` | `OpportunitiesStore`, `OpportunityApiService`, `Router` | `id = input.required<number>({ transform: numberAttribute })`, `rxResource` sur `getById`. `<app-layout-2>` : `form-opportunity` lié par `[(draft)]` en `[main]`, `card-opportunity-summary` (lit `draft()`) en `[aside]`. |

Les pages de création et de modification implémentent `HasUnsavedChanges { hasUnsavedChanges(): boolean }`.

### Présentation, feature Opportunités

| Composant | Entrées | Sorties | Rôle |
| --- | --- | --- | --- |
| `CardStatusStatsComponent` | `stats: OpportunitiesStats` | — | Quatre cartes par statut |
| `TableOpportunitiesComponent` | `rows: OpportunityRow[]` | `remove: OpportunityRow` | Tableau. Le lien Modifier pointe vers `[row.id, 'edit']`. |
| `FormOpportunityComponent` | `opportunity?`, `companies`, `contacts`, `draft = model<OpportunityInput>()` | `save: OpportunityInput`, `cancel` | Formulaire Signal Forms, signal public `isDirty` |
| `CardOpportunitySummaryComponent` | `opportunity: OpportunityInput`, `companies`, `contacts` | — | Récapitulatif en direct (OPP-03) : noms du client et du contact (`'—'` si absent), pastille de statut et montant en `computed` |
| `AuthPresentationComponent` (feature Auth) | — | — | Panneau `bg-dark text-white` (logo, texte) et onglets « Connexion » / « Inscription » en `routerLink` / `routerLinkActive` vers `/login` et `/register` |

**Formulaire d'opportunité (OPP-02, OPP-03, OPP-05).**
- `companyId` est un `linkedSignal` initialisé depuis l'opportunité.
- `contactId` est un `linkedSignal` de source `companyId`. Il revient à `null` quand le client change.
- Le `<select>` Contact est désactivé tant qu'aucun client n'est choisi.
- `companyContacts` est un `computed` qui filtre les contacts sur `entreprise_id`.
- Les `<select>` utilisent `[ngValue]`, pour que l'`id` reste un `number`.
- Les pages implémentent `hasUnsavedChanges()` avec la condition « formulaire modifié » (`f().dirty()`). Le bandeau affiche « Saisie en cours, non enregistrée » en création et « Modifications non enregistrées » en modification.
- Après un enregistrement réussi, la page remet `isDirty` à `false` avant de naviguer, sinon le guard s'ouvre.

### Cadre et composants partagés

| Composant | Contrat |
| --- | --- |
| `ShellComponent` | `<app-header />` puis `<main class="container py-4"><router-outlet /></main>` |
| `HeaderComponent` | Composant intelligent. Injecte `SessionService` et `Router`. Contient le logo, `<app-nav>` et `<app-user-connected>`, et gère la déconnexion. |
| `NavComponent` | Liens `routerLink` / `routerLinkActive` (« Opportunités », puis « Contacts » au TP). Ne connaît que des URL, n'importe rien de `features/`. |
| `UserConnectedComponent` | `user` en `input.required()`, avatar avec initiales en `computed`, prénom, nom, e-mail et bouton « Déconnexion », output `logout` |
| `Layout1Component` | Aucun input. Slots `[main]` et `[aside]`, chacun en `col-12 col-lg-6`. |
| `Layout2Component` | Aucun input. `[main]` en `col-12 col-lg-8`, `[aside]` en `col-12 col-lg-4`. |
| `TopSectionTitleComponent` | `title` en `input.required()`. Slots `[subtitle]` et `[actions]`. |
| `TopSectionReturnComponent` | `title` et `returnUrl` en `input.required()`, `returnLabel` en `input()` (valeur par défaut « Retour à la liste »). Slot `[actions]`. |
| `ConfirmDialogComponent` | `<dialog>` natif ouvert avec `showModal()`, placé une seule fois dans `app-component.html`. Il affiche la demande en cours de `ConfirmDialogService`. |
| `ConfirmDialogService` (`providedIn: 'root'`) | Garde la demande en cours dans un signal. `confirm(options)` renvoie une `Promise<boolean>`. Options : `title`, `message`, `confirmLabel`, `cancelLabel`, `danger` (bouton de confirmation en `btn-danger`). Utilisé par `unsavedChangesGuard`, qui n'a pas de template, et par la page liste pour la suppression. |
| `IconComponent` | `name: IconName` en `input.required()`. Template `<i class="bi" [class]="iconClass()" aria-hidden="true"></i>`, avec `iconClass = computed(() => ICONS[this.name()])`. |
| `unsavedChangesGuard` (`features/opportunities/`) | `CanDeactivateFn<HasUnsavedChanges>`. Si `hasUnsavedChanges()`, il renvoie `confirm()` avec les textes d'OPP-05 et `danger: true`. L'interface `HasUnsavedChanges` est déclarée dans `unsaved-changes-guard.ts`. |

Les layouts passent sur une seule colonne en dessous de 992 px (`lg`), conformément à COM-03.

## 9. Interface

- **Bootstrap 5.3 partout.**
  - Les couleurs se règlent uniquement par variables `--bs-*` dans `src/theme.css`.
  - Les `.css` des composants restent vides, sauf besoin précis.
  - N'écris pas de classe CSS maison quand une classe Bootstrap existe.
- **`theme.css`.**
  - Fond de page : `--bs-body-bg: #f4f5f9`.
  - Onglets d'authentification : `--bs-secondary-bg-subtle: #eef1f6`, avec la classe `bg-secondary-subtle`.
  - Panneau d'authentification : `bg-dark text-white`, avec `--bs-dark` et `--bs-dark-rgb` définis.
  - Boutons : changer `--bs-primary` ne recolore pas `.btn-primary`, car Bootstrap fige les couleurs des boutons à la compilation. `theme.css` redéfinit donc aussi les variables propres aux boutons (`--bs-btn-*`).
  - `theme.css` est chargé après Bootstrap.
- **Boîtes de dialogue** : `<dialog>` natif ouvert avec `showModal()`, mis en forme avec les classes Bootstrap. N'utilise pas les classes `.modal`, qui demandent le JavaScript de Bootstrap.
- **Éléments d'interface.**

  | Élément | Classes |
  | --- | --- |
  | Bandeau de saisie | `alert alert-warning`, dans le slot `[actions]` de `top-section-return` |
  | Message d'erreur | `alert alert-danger` |
  | Erreur de champ | `invalid-feedback` |
  | Chargement | `spinner-border` |
  | Bouton de confirmation dangereux | `btn-danger` |

- **Pastilles de statut.** `badge rounded-pill`, plus les classes de `STATUS_CLASSES`, et le texte fourni par le pipe `statusLabel`. Pas de composant dédié, pas de classe personnalisée.

  | Statut | Classes |
  | --- | --- |
  | Prospect | `bg-secondary-subtle text-secondary-emphasis` |
  | En cours | `bg-warning-subtle text-warning-emphasis` |
  | Gagne | `bg-success-subtle text-success-emphasis` |
  | Perdu | `bg-danger-subtle text-danger-emphasis` |

- **Icônes.** Seul `shared/icons-names.ts` connaît Bootstrap Icons. La constante `ICONS` associe un nom à une classe `bi-*`, et le type `IconName` en découle. On les utilise avec `<app-icon name="delete" />`.

  | Nom | Classe | Écrans |
  | --- | --- | --- |
  | `add` | `bi-plus-lg` | Liste, bouton « Nouvelle opportunité » |
  | `edit` | `bi-pencil` | Liste, bouton « Modifier » |
  | `delete` | `bi-trash3` | Liste, bouton « Supprimer » |
  | `back` | `bi-chevron-left` | Création et modification, lien de retour |
  | `alert` | `bi-exclamation-triangle` | Création et modification, bandeau |

- **Logo.** Le logo est `public/logo.svg`, affiché dans une balise `<img alt="Mini CRM">`. Ni le logo ni l'avatar à initiales ne sont des icônes.

## 10. Maquettes (`design/`)

- La correspondance entre écrans, routes, règles, maquettes et captures est dans le tableau « Maquettes et captures » de `CLAUDE.md`.
- Ouvre la maquette HTML et la capture de l'écran avant d'écrire son template. Elles montrent la structure, l'ordre des blocs, les libellés et le rendu attendu.
- Reproduis le rendu avec les classes Bootstrap et `theme.css`. Ne copie pas le CSS des maquettes, ni leurs polices (Inter, Space Grotesk) : l'application utilise les polices système.
- En cas d'écart, les specs fonctionnelles l'emportent sur les maquettes pour le comportement et les textes, et ce fichier l'emporte pour la technique. Signale l'écart dans ton résumé.

## 11. Qualité

- **ESLint 10 et angular-eslint 22.**
  - Active la règle `@typescript-eslint/no-floating-promises`.
  - `tsc --noEmit` doit passer.
- **`eslint-plugin-boundaries` 7.4** applique les règles d'import de la section 2.
  - Installe `eslint-plugin-boundaries` et `eslint-import-resolver-typescript` en dépendances de développement.
  - Écris la configuration dans la syntaxe v7 : règle `boundaries/dependencies` avec l'option `policies`. N'utilise pas `element-types` ni `rules`, qui sont dépréciés. Le document remis aux stagiaires montre l'ancienne syntaxe : ne la recopie pas (`docs/architecture.md`, décision 16).
  - Le support d'ESLint 10 n'est pas confirmé. Si le plugin ne s'installe pas, utilise la règle native `no-restricted-imports` avec les mêmes règles, et signale-le.
- **Tests.**
  - Suis `docs/TESTING.md` et `docs/E2E-TESTING.md`.
  - Chaque test cite l'identifiant de la règle fonctionnelle qu'il vérifie.
  - Couverture minimale : 80 % sur `src/app/features/` et `src/app/core/auth/`.
- **CI**, à chaque pull request, dans cet ordre : `ng lint`, `tsc --noEmit`, `ng test --watch=false --coverage`, puis les parcours Playwright critiques sur Chromium. Un échec bloque le merge.
