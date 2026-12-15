# Mini CRM : documentation technique

Cette documentation décrit l'application telle qu'elle est aujourd'hui : comment l'installer, comment elle est organisée et comment fonctionne chaque brique déjà en place. Elle est complétée à la fin de chaque étape de développement.

Les règles du projet (ce que l'application doit faire, comment nommer et ranger les fichiers, comment tester) sont dans le dossier `docs/`. Ce document explique le code qui en résulte.

## Sommaire

1. Démarrer le projet
2. Stack technique
3. Organisation du dépôt
4. Démarrage de l'application et routeur
5. Mise en forme : Bootstrap
6. Icônes : `IconComponent`
7. Outils pour l'IA
8. Tests
9. Journal des étapes

## 1. Démarrer le projet

Prérequis : Node.js et npm (le projet déclare `npm@11.21.3`).

| Action | Commande |
| --- | --- |
| Installer les dépendances | `npm install` |
| Lancer l'application en local | `ng serve`, puis ouvrir `http://localhost:4200` |
| Construire pour la production | `ng build` (résultat dans `dist/`) |
| Lancer les tests unitaires | `ng test --watch=false` |
| Installer le navigateur des tests E2E (une fois par machine) | `npx playwright install chromium` |
| Lancer les tests end-to-end | `npm run e2e` |

L'application appelle une API REST déjà déployée : `https://mini-crm-api-jwt-production.up.railway.app/api`. Sa documentation Swagger est disponible sur `/api-docs`, à la racine du serveur.

> Remarque : `ng build` affiche aujourd'hui un avertissement de budget (bundle initial d'environ 510 kB, pour un seuil d'avertissement de 500 kB fixé dans `angular.json`). Il vient de la feuille de style complète de Bootstrap. Ce n'est pas une erreur : le seuil d'erreur est à 1 MB.

## 2. Stack technique

| Outil | Version | Rôle |
| --- | --- | --- |
| Angular | 22.3 | Framework. Composants standalone, sans zone.js (détection des changements par les signals). |
| TypeScript | 6.0 | Langage. Le mode strict est actif, y compris dans les templates. |
| Vitest | 5 | Tests unitaires et d'intégration, lancés par `ng test` avec jsdom |
| Playwright (`@playwright/test`) | 1.65.2, version exacte | Tests end-to-end, lancés par `npm run e2e` |
| `@types/node` | 26 | Types de Node.js, pour la configuration et les tests Playwright |
| Bootstrap | 5.3 | Mise en forme |
| Bootstrap Icons | 1.13 | Icônes, utilisées uniquement via `IconComponent` |
| Prettier | 3.8 | Formatage du code |

Les outils suivants sont prévus par les specs et seront ajoutés dans les prochaines étapes : NgRx Signals (état des features), ESLint avec `eslint-plugin-boundaries` (qualité et règles d'import).

> Remarque : lors d'un `npm install`, npm 11 peut afficher un avertissement `install-scripts` pour `esbuild`, `lmdb` et `msgpackr-extract`. npm n'exécute plus par défaut les scripts d'installation des paquets. L'application se construit et se teste normalement malgré cet avertissement.

## 3. Organisation du dépôt

```text
CLAUDE.md               instructions pour Claude Code (voir section 6)
docs/                   règles du projet, écrites pour Claude Code
documentation/          cette documentation technique, écrite pour les développeurs
design/maquettes/       maquettes HTML de chaque écran
design/captures/        captures PNG des mêmes écrans
e2e/                    tests end-to-end Playwright
└── tsconfig.json       vérification des types des fichiers E2E et de playwright.config.ts
playwright.config.ts    configuration de Playwright
public/                 fichiers servis tels quels (favicon)
src/
├── index.html, main.ts, styles.css
└── app/
    ├── app-component.ts, .html, .css   composant racine
    ├── app.config.ts                   configuration de l'application (routeur…)
    ├── app.routes.ts                   routes de l'application
    └── shared/         briques réutilisables, sans notion métier
        ├── icon-component.ts, .html, .css
        └── icons-names.ts
```

Le code de l'application est réparti en quatre zones, avec des imports qui ne vont que dans un sens. Pour l'instant, seule la zone `shared/` existe.

| Zone | Contenu | Peut importer |
| --- | --- | --- |
| `core/` | authentification, cadre de l'application (en-tête, layouts) | `shared/` |
| `shared/` | composants, services et pipes génériques | rien de l'application |
| `data-access/` | modèles et services d'appel à l'API | `core/` |
| `features/` | une fonctionnalité par dossier, chargée à la demande | `core/`, `shared/`, `data-access/` |

Le détail de l'arborescence cible et des conventions de nommage est dans `docs/specs-techniques.md`, sections 2 et 3.

## 4. Démarrage de l'application et routeur

### Démarrage

`src/main.ts` démarre l'application avec `bootstrapApplication(AppComponent, appConfig)`. L'application est standalone : il n'y a aucun `NgModule`. Elle est aussi zoneless : zone.js n'est pas chargé, et ce sont les signals qui déclenchent la mise à jour de l'affichage.

### Composant racine (`app-component.ts`)

`AppComponent` (sélecteur `app-root`, attendu par `index.html`) n'a aucune logique. Son template ne contient que `<router-outlet />`, l'emplacement où le routeur affiche la page de la route active. Il importe donc seulement `RouterOutlet`.

La mise en page (en-tête, menu) ne se trouve pas dans la racine : elle dépend de la route. Elle sera portée par un composant `ShellComponent`, parent des routes de la zone connectée.

Le composant racine suit la convention de nommage du projet (`app-component.ts`, classe `AppComponent`), et non celle du CLI (`app.ts`, classe `App`). Il n'a pas de test : un template sans logique ne se teste pas (voir `docs/TESTING.md`).

### Configuration (`app.config.ts`)

| Fournisseur | Rôle |
| --- | --- |
| `provideBrowserGlobalErrorListeners()` | transmet à Angular les erreurs non interceptées du navigateur |
| `provideRouter(routes, …)` | déclare le routeur et les routes de `app.routes.ts` |
| `withComponentInputBinding()` | les paramètres de route, les query params et les `data` d'une route arrivent directement dans les `input()` du composant routé, sans injecter `ActivatedRoute` |
| `withRouterConfig({ canceledNavigationResolution: 'computed' })` | quand une navigation est annulée (par un guard, après un « retour » du navigateur), Angular ramène l'historique du navigateur exactement à sa position précédente, au lieu de remplacer l'entrée courante |

Exemple de paramètre de route reçu en input, pour une route `:id/edit` :

```ts
readonly id = input.required<number>({ transform: numberAttribute });
```

### Routes (`app.routes.ts`)

Le tableau `routes` est encore vide : l'application affiche une page blanche. Les routes de l'authentification et des opportunités y seront ajoutées, chargées à la demande (lazy loading).

## 5. Mise en forme : Bootstrap

Bootstrap et Bootstrap Icons sont installés avec npm :

```bash
npm install bootstrap bootstrap-icons
```

Leurs feuilles de style sont déclarées dans `angular.json`, tableau `projects.mini-crm.architect.build.options.styles` :

```json
"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "node_modules/bootstrap-icons/font/bootstrap-icons.min.css",
  "src/styles.css"
]
```

- L'ordre compte : Bootstrap d'abord, puis les icônes, puis les styles de l'application, qui peuvent ainsi surcharger ceux de Bootstrap.
- Seul le CSS de Bootstrap est chargé, pas son JavaScript. Les composants qui en ont besoin (boîtes de dialogue, par exemple) sont réalisés en Angular, avec l'élément natif `<dialog>`.
- Après une modification d'`angular.json`, il faut relancer `ng serve`.

Règles de mise en forme du projet :
- on utilise les classes de Bootstrap (`btn`, `card`, `row`, `col-lg-6`…) plutôt que du CSS écrit à la main ;
- les couleurs se règlent par les variables CSS de Bootstrap (`--bs-*`), dans un fichier `src/theme.css` qui sera créé lors d'une prochaine étape ;
- les fichiers `.css` des composants restent vides, sauf besoin précis.

## 6. Icônes : `IconComponent`

### Principe

Les écrans n'utilisent jamais directement les classes de Bootstrap Icons (`bi-trash3`…). Ils affichent une icône par un nom métier :

```html
<app-icon name="delete" />
```

Deux fichiers seulement connaissent Bootstrap Icons :

| Fichier | Rôle |
| --- | --- |
| `src/app/shared/icons-names.ts` | table de correspondance entre un nom et une classe Bootstrap Icons |
| `src/app/shared/icon-component.ts` | composant qui reçoit le nom et affiche l'icône correspondante |

Changer de bibliothèque d'icônes revient donc à modifier ces deux fichiers, sans toucher aux écrans.

### La table de correspondance (`icons-names.ts`)

```ts
export const ICONS = {
  add: 'bi-plus-lg',
  edit: 'bi-pencil',
  delete: 'bi-trash3',
  back: 'bi-chevron-left',
  alert: 'bi-exclamation-triangle',
} as const;

export type IconName = keyof typeof ICONS;
```

- `as const` rend la table en lecture seule : aucune partie de l'application ne peut la modifier. Chaque valeur garde aussi son type exact (`'bi-plus-lg'` au lieu de `string`).
- `IconName` est déduit des clés de la table : `'add' | 'edit' | 'delete' | 'back' | 'alert'`. Il n'y a pas de liste à tenir à jour à la main.

| Nom | Classe | Utilisation |
| --- | --- | --- |
| `add` | `bi-plus-lg` | bouton « Nouvelle opportunité » |
| `edit` | `bi-pencil` | bouton « Modifier » |
| `delete` | `bi-trash3` | bouton « Supprimer » |
| `back` | `bi-chevron-left` | lien de retour à la liste |
| `alert` | `bi-exclamation-triangle` | bandeau de saisie non enregistrée |

### Le composant (`icon-component.ts`)

```ts
export class IconComponent {
  readonly name = input.required<IconName>();
  protected readonly iconClass = computed(() => ICONS[this.name()]);
}
```

```html
<i class="bi" [class]="iconClass()" aria-hidden="true"></i>
```

- `name` est un input obligatoire, typé `IconName`. Un nom inconnu est refusé à la compilation : `<app-icon name="trash" />` provoque l'erreur `Type '"trash"' is not assignable to type '"add" | "edit" | "delete" | "back" | "alert"'`.
- `iconClass` est un `computed` : il traduit le nom en classe et se recalcule automatiquement si le parent change le nom.
- Le parent n'importe que `IconComponent`, dans le tableau `imports` de son décorateur. Il n'a pas besoin d'importer `ICONS`.
- `aria-hidden="true"` masque l'icône aux lecteurs d'écran : le texte du bouton ou du lien porte le sens.

### Ajouter une icône

1. Choisir l'icône sur le site de Bootstrap Icons et noter sa classe (`bi-…`).
2. Ajouter une ligne dans `ICONS`, avec un nom qui décrit l'usage (`save`) plutôt que le dessin (`floppy`).
3. Utiliser `<app-icon name="save" />`. Le type `IconName` inclut le nouveau nom automatiquement.

## 7. Outils pour l'IA

Le projet est développé avec Claude Code. Plusieurs fichiers lui sont destinés.

| Fichier | Rôle |
| --- | --- |
| `CLAUDE.md` | instructions lues par Claude Code à chaque session : rôle, documents de référence, règles, commandes |
| `docs/specs-fonctionnelles.md` | ce que voit et fait l'utilisateur, règles numérotées (`COM`, `AUTH`, `OPP`) |
| `docs/specs-techniques.md` | stack, arborescence, nommage, contrat de chaque composant |
| `docs/architecture.md` | décisions d'architecture, leurs raisons et leurs pièges |
| `docs/TESTING.md`, `docs/E2E-TESTING.md` | méthode des tests Vitest et Playwright |
| `docs/plan.md` | étapes de réalisation de l'application |
| `docs/methode-pedagogique.md` | déroulé de chaque étape pendant la formation |
| `.mcp.json` | serveurs MCP mis à disposition de Claude Code |

Deux serveurs MCP sont déclarés dans `.mcp.json`. Ils sont lancés avec `cmd /c npx …`, la forme nécessaire sous Windows.

| Serveur | Commande | Usage |
| --- | --- | --- |
| `angular-cli` | `npx ng mcp` | documentation et bonnes pratiques Angular à jour |
| `playwright` | `npx @playwright/mcp@0.0.87` | piloter un navigateur pour comparer l'application aux captures de `design/` |

## 8. Tests

La méthode des tests est décrite dans `docs/TESTING.md` (Vitest) et `docs/E2E-TESTING.md` (Playwright).

### Tests unitaires et d'intégration (Vitest)

Aucun test n'est encore écrit pour les briques en place. `IconComponent` n'a pas de test dédié : il ne contient pas de logique propre et sera vérifié à travers les tests des pages qui l'utilisent.

### Tests end-to-end (Playwright)

Playwright est installé et configuré. Aucun parcours n'est encore testé : chaque parcours le sera dès que ses écrans existeront.

- **Version figée.** `package.json` contient `"@playwright/test": "1.65.2"`, sans `^`. Les versions mineures de Playwright peuvent contenir des changements cassants, et chaque version utilise ses propres navigateurs. Pour mettre à jour : lire les notes de version, puis `npm install --save-dev --save-exact @playwright/test@<version>` et `npx playwright install chromium`.
- **Navigateur.** Chromium seul pour le développement. Il se télécharge une fois par machine avec `npx playwright install chromium`.
- **Lancement.** `npm run e2e` exécute `playwright test`. Il n'est pas nécessaire de lancer l'application avant : Playwright démarre `ng serve` lui-même, ou réutilise celui qui tourne déjà sur le port 4200.
- **Rapport.** Après une exécution, `npx playwright show-report` ouvre le rapport HTML. En local, il s'ouvre tout seul quand un test échoue.
- **Mise au point.** `npx playwright test --ui` ouvre l'interface graphique de Playwright, pour lancer un test et suivre chacune de ses étapes.

Réglages de `playwright.config.ts` :

| Option | Valeur | Raison |
| --- | --- | --- |
| `testDir` | `./e2e` | les tests E2E sont séparés des specs Vitest de `src/` |
| `fullyParallel` | `true` | tous les tests tournent en parallèle, ce qui impose des tests indépendants |
| `forbidOnly` | `true` en CI | un `test.only` oublié fait échouer la CI |
| `retries` | 2 en CI, 0 en local | en CI, obtenir une trace de l'échec ; en local, voir tout de suite un test instable |
| `reporter` | `'html'` | rapport consultable dans `playwright-report/` |
| `use.baseURL` | `http://localhost:4200` | les tests écrivent des chemins relatifs (`page.goto('/login')`) |
| `use.trace` | `'on-first-retry'` | une trace n'est enregistrée que lorsqu'un test échoué est relancé |
| `projects` | `chromium` (`Desktop Chrome`) | un seul navigateur au quotidien |
| `webServer` | `npm run start` sur `http://localhost:4200` | Playwright démarre l'application, ou réutilise un serveur local déjà lancé (sauf en CI) |

Les variables d'environnement sont lues avec `process.env['CI']`, et non `process.env.CI` : le `tsconfig.json` du projet active `noPropertyAccessFromIndexSignature`.

`e2e/tsconfig.json` hérite du `tsconfig.json` racine, ajoute les types de Node.js (`process`) et vérifie `e2e/` ainsi que `playwright.config.ts`. Vérification des types : `npx tsc --noEmit -p e2e/tsconfig.json`.

Les dossiers `playwright-report/`, `test-results/` et `playwright/.auth/` sont ignorés par Git.

## 9. Journal des étapes

| Étape | Contenu | Commit |
| --- | --- | --- |
| 1 | Création de l'application avec `ng new` (Angular 22.3, Vitest) | `d7e6fe2` |
| 2 et 3 | Ajout de `CLAUDE.md`, de `docs/` et des maquettes de `design/` | `b4d8d1e` |
| 4 | Déclaration des MCP Angular CLI et Playwright dans `.mcp.json` | `b4d8d1e` |
| 5 et 6 | Installation de Bootstrap et Bootstrap Icons, déclaration dans `angular.json` | `1a32ad3` |
| 7 | `IconComponent` et table `ICONS` | `de180fc` |
| 8 | Installation et configuration de Playwright 1.65.2 (`playwright.config.ts`, `e2e/tsconfig.json`, script `e2e`) | `be037e3` |
| 9 | Racine de l'application : `AppComponent`, `<router-outlet />`, `withComponentInputBinding()`, `canceledNavigationResolution: 'computed'` | voir l'historique Git, messages `Step 9: …` |
