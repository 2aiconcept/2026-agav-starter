# Méthode pédagogique : comment dérouler chaque étape

Ce fichier fixe la façon de travailler pendant la formation. Il s'applique à chaque étape de `docs/plan.md`, quel que soit le fichier à écrire : composant, template, pipe, service, store, guard, fonction utilitaire, test.

Une étape a jusqu'à trois phases, toujours dans cet ordre :
1. le code ;
2. les tests Vitest, si `docs/TESTING.md` en prévoit pour les fichiers de l'étape ;
3. les tests E2E, si l'étape termine un parcours de `docs/E2E-TESTING.md`.

Chaque phase suit le même schéma : plan (STOP), création des fichiers, commentaires (STOP), code (STOP entre les blocs, sauf pour les tests Vitest), vérifications, documentation, commit, récap.

## Qui fait quoi

- **Le formateur** pilote. Il valide chaque plan avec les stagiaires avant que tu continues.
- **Les stagiaires** écrivent le code eux-mêmes, petit bloc par petit bloc. Le formateur peut leur demander d'essayer avant de montrer ta correction.
- **Claude Design** reçoit trois livrables de chaque phase (code, tests Vitest, tests E2E) : le plan, les commentaires des fichiers et le récap. Il en tire des slides pour le support de cours.
- **Toi**, tu prépares ces livrables, tu crées les fichiers, tu écris le code après validation, tu vérifies, tu documentes et tu commites.

## Règles générales

- **Une étape à la fois.** Ne commence jamais l'étape suivante de `docs/plan.md` sans que le formateur le demande.
- **Arrête-toi à chaque point « STOP ».** Attends l'accord explicite du formateur (« ok », « validé », « suite »…) avant de continuer.
- **La version la plus simple d'abord.** Écris la solution la plus simple qui respecte les specs, les nouveautés d'Angular 22 (signals, `input()`, `inject()`, control flow, Signal Forms…) et les bonnes pratiques. Pas d'abstraction anticipée : un raffinement prévu plus tard fera l'objet de sa propre étape.
- **Livrables copiables.** Le plan, les commentaires et le récap s'affichent dans la conversation en Markdown autonome, compréhensible sans le reste de la conversation, puisqu'ils seront collés tels quels dans Claude Design. Dans ces livrables, écris les chemins de fichiers en texte (`src/app/shared/icon-component.ts`), pas en liens.
- **Liens vers la documentation officielle.** Chaque plan (phase 1, 2 ou 3) se termine par une section « Documentation officielle » : voir la section du même nom à la fin de ce fichier.
- **Langue.** Les livrables et les commentaires du code sont en français. Le code reste en anglais (voir `CLAUDE.md`).
- Les règles de `CLAUDE.md`, des specs, de `docs/TESTING.md` et de `docs/E2E-TESTING.md` restent toutes valables. Cette méthode fixe seulement l'ordre et la forme du travail.

## Phase 1 : le code de l'étape

### 1.1 Plan de l'étape (STOP)

Prépare le plan avec la méthode de lecture de `CLAUDE.md` (specs, décisions d'architecture, maquette et capture), puis affiche-le dans la conversation :

```markdown
## Étape N : <titre>

**Objectif** : ce que l'étape apporte à l'application, en une ou deux phrases.

**Règles des specs** : identifiants (`OPP-01`…) ou « aucune » pour une étape technique.

**Fichiers**, dans l'ordre d'écriture :

| # | Fichier | Rôle |
| --- | --- | --- |
| 1 | `src/app/...` | ... |

**Notions Angular et bonnes pratiques** : les nouveautés et décisions d'architecture que l'étape montre, avec une phrase chacune.

**Hors de cette étape** : ce qu'on reporte, et à quelle étape.

**Documentation officielle** :
- [Titre de la page](https://...) : ce qu'on y lit, en une ligne.
```

STOP : attends la validation du plan. Si le formateur le modifie, réaffiche le plan corrigé.

### 1.2 Création des fichiers

- Crée les fichiers avec le CLI chaque fois qu'un schematic existe (`ng g c`, `ng g s`, `ng g p`, `ng g guard`, `ng g interceptor`), avec les options de `CLAUDE.md` et `--skip-tests` : les specs sont écrites en phase 2.
- Affiche chaque commande dans la conversation avant de la lancer, puis la liste des fichiers créés.
- Pour un fichier sans schematic (`-util.ts`, `-model.ts`, `*.routes.ts`, `theme.css`…), indique son chemin et crée-le vide ou avec son squelette minimal.

### 1.3 Commentaires (STOP)

Écris dans chaque fichier la logique uniquement en commentaires, sans code de logique :

- **le squelette commenté compile toujours.** Les stagiaires récupèrent le dépôt à ce stade (commit, puis push si le formateur le demande) : `ng build` et `tsc --noEmit` doivent passer, avant comme après chaque bloc.
  - Un fichier existant garde son code qui fonctionne. Ne le remplace jamais par des commentaires : ajoute les commentaires des blocs à écrire là où ils iront.
  - Un nouveau fichier garde le squelette généré par le CLI (imports utilisés, décorateur, classe vide), qui compile.
  - Si un import, un fichier ou une classe renommés sont indispensables à la compilation (par exemple `main.ts` après un renommage), écris-les dès le squelette, avec un commentaire d'explication non numéroté.
  - Vérifie avec `ng build` avant d'afficher les commentaires.
- écris un commentaire par élément : import utile, propriété, signal, input, output, `computed`, méthode, bloc de template ;
- numérote seulement les commentaires des blocs à écrire, dans l'ordre d'écriture, fichier par fichier : `// 1.`, `// 2.`… (`<!-- 1. -->` en HTML). Le numéro sert de repère pour écrire bloc par bloc. Une ligne déjà présente peut avoir un commentaire d'explication, sans numéro ;
- chaque commentaire fait une ou deux lignes au plus. Il dit ce que fait l'élément et pourquoi, et nomme la notion Angular utilisée (« `input.required()` : le parent doit fournir le nom ») ;
- n'écris pas de code dans les commentaires : un stagiaire doit pouvoir l'écrire à partir de la phrase.

Affiche ensuite les commentaires de chaque fichier dans la conversation, sous un titre par fichier.

STOP : attends la validation des commentaires.

### 1.4 Code, bloc par bloc (STOP entre chaque bloc)

- Un bloc correspond au code d'un commentaire numéroté, parfois de deux commentaires très courts.
- Écris le code sous son commentaire, dans l'ordre des numéros, fichier par fichier dans l'ordre du plan. Le commentaire reste au-dessus du code : il fait partie de l'exemple.
- Choisis l'ordre des blocs pour que l'application compile après chacun d'eux. Si deux blocs ne compilent qu'ensemble (un import et son utilisation), écris-les dans le même bloc.
- Après chaque bloc, affiche dans la conversation le numéro du bloc, le commentaire et le code écrit.
- STOP : attends « suite » avant le bloc suivant. Si le formateur demande d'enchaîner (« tout le fichier », « enchaîne »), écris les blocs suivants sans t'arrêter, jusqu'à la fin de ce qu'il a demandé.

### 1.5 Vérifications

Lance les commandes de vérification de `CLAUDE.md` qui existent à ce stade du projet : `ng build`, `tsc --noEmit -p tsconfig.app.json`, `ng lint` dès qu'ESLint est installé, `ng test --watch=false` dès qu'un spec existe. Si une commande échoue, corrige avant de continuer et explique la correction dans la conversation. Si l'étape est visible à l'écran, compare le rendu à la capture avec le MCP Playwright.

### 1.6 Documentation technique

Complète `documentation/documentation-technique.md` (voir la dernière section de ce fichier) avec ce que l'étape a ajouté.

### 1.7 Plan

Coche l'étape dans `docs/plan.md`.

### 1.8 Commit automatique

Le formateur a validé une fois pour toutes ce commit automatique en fin de phase 1 et de phase 2.

- Vérifie `git status` : ne commite que les fichiers de l'étape, jamais de secret ni de fichier ignoré.
- Message en anglais, à l'impératif, préfixé par le numéro d'étape : `Step 9: add SessionService`. Le corps liste les fichiers. Termine par la ligne `Co-Authored-By` prévue par le harness.
- Ne pousse pas (`git push`) sans que le formateur le demande.

### 1.9 Récap du code

Affiche le récap dans la conversation :

```markdown
## Récap de l'étape N : <titre>

**Ce qui a été fait** : fichiers créés ou modifiés, avec leur rôle en une phrase.

**Pourquoi** : les choix faits, les décisions d'architecture et les notions Angular montrées.

**Règles des specs couvertes** : identifiants, ou « aucune ».

**Écarts ou ambiguïtés** : entre specs, maquettes et code, ou « aucun ».

**Vérifications** : chaque commande et son résultat.

**Commit** : hash court et message.

**Suite** : les tests Vitest de la phase 2, ou « pas de test Vitest pour cette étape » avec la raison tirée de `docs/TESTING.md`. Puis, si l'étape termine un parcours, « test E2E à écrire : <parcours> (<règle>) » ; sinon, rien.
```

## Phase 2 : les tests Vitest de l'étape

Si `docs/TESTING.md` ne prévoit aucun test pour les fichiers de l'étape (tableau « Quel test pour quel fichier »), dis-le dans le récap et passe directement à la phase 3, ou à la fin de l'étape s'il n'y a pas de test E2E.

### 2.1 Plan des tests (STOP)

Construis le plan avec la méthode de `docs/TESTING.md` : à partir des specs fonctionnelles, jamais du code, avec un objectif de robustesse et de non-régression. Affiche-le dans la conversation :

```markdown
## Tests de l'étape N : <titre>

| Règle | Comportement vérifié | Niveau | Cas | Fichier spec |
| --- | --- | --- | --- | --- |
| OPP-01 | le total par statut additionne les montants | unitaire | nominal, liste vide, statut absent | `compute-stats-util.spec.ts` |

**Ce qu'on ne teste pas, et pourquoi** : ...

**Manques des specs** : cas limites ou d'erreur dont la spec ne dit rien, ou « aucun ».

**Documentation officielle** :
- [Titre de la page](https://...) : ce qu'on y lit, en une ligne.
```

STOP : attends la validation du plan des tests.

### 2.2 Création des fichiers de test

Crée les fichiers `.spec.ts` prévus par le plan, et les fabriques de `src/testing/` s'il en faut. Affiche leurs chemins dans la conversation.

### 2.3 Commentaires des tests (STOP)

Écris dans chaque spec les `describe` et les `it` avec leurs vrais titres (identifiant de la règle compris), et dans chaque test des commentaires seulement :

- `// Préparer :` les données et l'état de départ ;
- `// Agir :` l'action de l'utilisateur ou l'appel testé ;
- `// Vérifier :` le résultat attendu, avec sa valeur tirée de la spec.

Une ou deux lignes par commentaire. Affiche ensuite les commentaires de chaque spec dans la conversation, puis demande : « Puis-je passer à l'écriture des tests ? »

STOP : attends l'accord du formateur.

### 2.4 Écriture des tests

- Écris le code sous les commentaires, qui restent en place. Si le formateur demande d'avancer test par test, applique la règle « bloc par bloc » de la phase 1.
- Lance `ng test --watch=false`.
- Pour la logique métier, les guards et les tests de bug, casse temporairement le code testé, constate l'échec, puis restaure le code (`docs/TESTING.md`, étape 8). Dis dans la conversation ce que tu as cassé et ce qui a échoué.

### 2.5 Fin de la phase 2

1. Complète la documentation technique (section « Tests » de l'étape).
2. Commit automatique, comme en 1.8 : `Step 9: add SessionService tests`.
3. Affiche le récap des tests :

```markdown
## Récap des tests de l'étape N : <titre>

**Tests écrits** : par fichier, chaque test avec la règle et le comportement vérifiés.

**Robustesse et non-régression** : ce que ces tests empêchent de casser sans qu'on le voie.

**Tests vus en échec** : ce qui a été cassé temporairement, et le test qui a échoué.

**Résultat** : sortie de `ng test --watch=false --coverage` (nombre de tests, durée, couverture de `features/` et `core/auth/` quand elle s'applique).

**Tests existants modifiés, désactivés ou supprimés** : avec la raison, ou « aucun ».

**Commit** : hash court et message.
```

S'il n'y a pas de test E2E à écrire, l'étape est alors terminée : attends que le formateur lance la suivante.

## Phase 3 : les tests E2E de l'étape

### Quand

Un test E2E s'écrit dans l'étape qui termine son parcours, c'est-à-dire dès que tous les écrans, routes et appels d'API du parcours existent. Les parcours sont listés dans `docs/E2E-TESTING.md`, section « Parcours attendus ». Dans `docs/plan.md`, ces étapes portent la mention `E2E : <règle>`.

- **Annonce-le.** À la fin du récap de la phase 2 (ou du récap de la phase 1 s'il n'y a pas de test Vitest), écris dans la conversation : « Cette étape termine le parcours <parcours> (<règle>) : il y a un test E2E à écrire. On passe au plan des tests E2E ? »
- STOP : attends l'accord du formateur.
- Si un parcours devient complet dans une étape qui ne porte pas la mention, ou si une étape qui la porte ne le termine pas, signale-le et propose de corriger `docs/plan.md`.
- La première phase 3 crée aussi le socle commun, s'il n'existe pas encore : `e2e/fixtures.ts`, `e2e/auth.setup.ts` et le premier page object. Il apparaît dans le plan des tests E2E, comme n'importe quel fichier. Les phases 3 suivantes réutilisent ce socle et ne l'étendent que pour leurs besoins.

### 3.1 Plan des tests E2E (STOP)

Construis le plan avec la méthode de `docs/E2E-TESTING.md`, puis affiche-le dans la conversation :

```markdown
## Tests E2E de l'étape N : <parcours>

**Parcours** : ce que vient faire l'utilisateur, du premier clic au résultat visible, en quelques étapes numérotées.

**Règles** : identifiants, et le résultat visible à vérifier pour chacune.

**Tests** :

| Test | Règle | Démarre connecté ? | Données créées par l'API | Résultat vérifié |
| --- | --- | --- | --- | --- |
| `AUTH-02 logs in with valid credentials` | AUTH-02 | non | aucune | arrivée sur la liste |

**Fichiers** (spec, page objects, fixtures), dans l'ordre d'écriture :

| # | Fichier | Rôle | Nouveau ou complété |
| --- | --- | --- | --- |

**Locators** : pour chaque élément utilisé, son rôle et son nom accessible, vérifiés avec le MCP Playwright sur l'application lancée. Signale ici tout élément sans nom accessible, à corriger dans l'application.

**Hors E2E** : ce qui est déjà couvert par Vitest et qu'on ne refait pas.

**Documentation officielle** :
- [Titre de la page](https://...) : ce qu'on y lit, en une ligne.
```

STOP : attends la validation du plan des tests E2E.

### 3.2 Création des fichiers

Crée les fichiers prévus (spec, page objects, fixtures) et affiche leurs chemins dans la conversation.

### 3.3 Commentaires (STOP)

Écris la logique uniquement en commentaires, numérotés comme en phase 1 :

- dans un page object : un commentaire par locator et par action de l'utilisateur, avec le rôle et le nom accessible visés ;
- dans les fixtures : un commentaire par fixture, avec ce qu'elle prépare et ce qu'elle nettoie ;
- dans le spec : les `describe` et les `test` avec leurs vrais titres, puis dans chaque test `// Préparer :`, `// Agir :` et `// Vérifier :`, en une ou deux lignes chacun.

Affiche les commentaires de chaque fichier dans la conversation, puis demande : « Puis-je passer à l'écriture des tests E2E ? »

STOP : attends l'accord du formateur.

### 3.4 Code, bloc par bloc (STOP entre chaque bloc)

Applique la règle de la phase 1.4 : un bloc par commentaire numéroté, dans l'ordre du plan des fichiers. Affiche après chaque bloc son numéro, son commentaire et son code, pour que les stagiaires le recopient, puis attends « suite », sauf si le formateur demande d'enchaîner.

### 3.5 Vérifications

- Lance `npx playwright test` sur les tests de l'étape, puis sur toute la suite.
- Casse temporairement l'application (renomme un bouton, change une route), constate que le test échoue avec un message clair, puis restaure le code. Dis dans la conversation ce que tu as cassé et ce qui a échoué.
- Vérifie la grille de relecture de `docs/E2E-TESTING.md`.

### 3.6 Fin de la phase 3

1. Complète la documentation technique (tests E2E : comment les lancer, parcours couverts, page objects et fixtures disponibles).
2. Commit automatique, comme en 1.8 : `Step 12: add login E2E tests`.
3. Affiche le récap des tests E2E :

```markdown
## Récap des tests E2E de l'étape N : <parcours>

**Parcours couverts** : chaque test avec sa règle et le résultat visible vérifié.

**Socle E2E** : page objects et fixtures créés ou complétés, avec leur rôle.

**Bonnes pratiques montrées** : locators accessibles, assertions web-first, `storageState`, données uniques créées par l'API et nettoyées…

**Corrections d'accessibilité** faites dans l'application, ou « aucune ».

**Tests vus en échec** : ce qui a été cassé temporairement, et le message d'échec.

**Résultat** : sortie de `npx playwright test` (nombre de tests, durée, navigateur).

**Tests existants modifiés, désactivés ou supprimés** : avec la raison, ou « aucun ».

**Commit** : hash court et message.
```

L'étape est alors terminée. Attends que le formateur lance la suivante.

## Documentation officielle dans les plans

Le formateur ouvre ces liens en lisant le plan avec les stagiaires, et Claude Design les reprend dans les slides. Ils doivent donc fonctionner et viser la bonne page.

- **Où** : en fin de chaque plan de phase (code, tests Vitest, tests E2E), dans la section « Documentation officielle ».
- **Combien** : 2 à 6 liens, un par notion importante de la phase. Chaque lien a un titre lisible et une ligne qui dit ce qu'on y lit.
- **Forme** : un lien Markdown avec l'URL complète, `[Titre](https://angular.dev/guide/signals)`, puisque le plan sera collé ailleurs.
- **Sources** : documentation officielle uniquement : `angular.dev`, `ngrx.io`, `rxjs.dev`, `vitest.dev`, `playwright.dev`, `getbootstrap.com`, `icons.getbootstrap.com`, `developer.mozilla.org`, `typescriptlang.org`. Pas de blog, de tutoriel ni d'article tiers.
- **Vérification** : vérifie chaque lien avant de le mettre dans le plan.
  - Pour Angular, cherche d'abord avec `search_documentation` du MCP `angular-cli`, qui renvoie des pages de `angular.dev`.
  - Sinon, ouvre la page et contrôle son titre. Attention : `angular.dev` et `ngrx.io` répondent `200` même pour une page inexistante. Sur `angular.dev`, une page inexistante a le titre « Home • Angular ».
  - Le tableau ci-dessous liste des pages déjà vérifiées le 15 décembre 2026. Utilise-les en priorité quand elles conviennent, et ajoute-y toute nouvelle page vérifiée.

| Sujet | Page |
| --- | --- |
| Signals | [Signals](https://angular.dev/guide/signals) |
| `linkedSignal` | [Dependent state with linkedSignal](https://angular.dev/guide/signals/linked-signal) |
| `resource`, `rxResource` | [Async reactivity with resources](https://angular.dev/guide/signals/resource) |
| `computed` (API) | [computed](https://angular.dev/api/core/computed) |
| Composants | [Anatomy of components](https://angular.dev/guide/components) |
| `input()` | [Accepting data with input properties](https://angular.dev/guide/components/inputs) |
| `output()` | [Custom events with outputs](https://angular.dev/guide/components/outputs) |
| `ng-content` | [Content projection with ng-content](https://angular.dev/guide/components/content-projection) |
| `@if`, `@for`, `@switch` | [Control flow](https://angular.dev/guide/templates/control-flow) |
| Pipes | [Pipes](https://angular.dev/guide/templates/pipes) |
| `inject()` | [Dependency Injection](https://angular.dev/guide/di) |
| Routage | [Routing](https://angular.dev/guide/routing) |
| Guards | [Control route access with guards](https://angular.dev/guide/routing/route-guards) |
| Définir des routes | [Define routes](https://angular.dev/guide/routing/define-routes) |
| Lazy loading | [Route Loading Strategies](https://angular.dev/guide/routing/loading-strategies) |
| Redirections | [Redirecting routes](https://angular.dev/guide/routing/redirecting-routes) |
| `<router-outlet>` | [Show routes with Outlets](https://angular.dev/guide/routing/show-routes-with-outlets) |
| Paramètres de route | [Read route state](https://angular.dev/guide/routing/read-route-state) |
| `provideRouter` | [provideRouter](https://angular.dev/api/router/provideRouter) |
| `withComponentInputBinding` | [withComponentInputBinding](https://angular.dev/api/router/withComponentInputBinding) |
| `withRouterConfig` | [withRouterConfig](https://angular.dev/api/router/withRouterConfig) |
| Options du routeur (`canceledNavigationResolution`) | [ExtraOptions](https://angular.dev/api/router/ExtraOptions) |
| `RouterOutlet` | [RouterOutlet](https://angular.dev/api/router/RouterOutlet) |
| `bootstrapApplication` | [bootstrapApplication](https://angular.dev/api/platform-browser/bootstrapApplication) |
| Signal Forms | [Forms](https://angular.dev/guide/forms/signals/overview) |
| `HttpClient` | [HTTP Client](https://angular.dev/guide/http) |
| Intercepteurs | [Intercepting requests and responses](https://angular.dev/guide/http/interceptors) |
| Zoneless | [Zoneless](https://angular.dev/guide/zoneless) |
| `ng generate` | [ng generate](https://angular.dev/cli/generate) |
| Style guide | [Style Guide](https://angular.dev/style-guide) |
| MCP Angular CLI | [Angular CLI MCP Server setup](https://angular.dev/ai/mcp) |
| Tests Angular | [Testing](https://angular.dev/guide/testing) |
| Tests de composants | [Basics of testing components](https://angular.dev/guide/testing/components-basics) |
| Tests HTTP | [HTTP testing](https://angular.dev/guide/http/testing) |
| SignalStore | [SignalStore](https://ngrx.io/guide/signals/signal-store) |
| `rxMethod` | [RxJS Integration](https://ngrx.io/guide/signals/rxjs-integration) |
| `forkJoin` | [forkJoin](https://rxjs.dev/api/index/function/forkJoin) |
| Vitest | [Getting Started](https://vitest.dev/guide/) |
| Mocks Vitest | [Mocking](https://vitest.dev/guide/mocking) |
| API `vi` | [Vi](https://vitest.dev/api/vi) |
| Browser Mode | [Browser Mode](https://vitest.dev/guide/browser/) |
| Playwright | [Installation](https://playwright.dev/docs/intro) |
| Configuration Playwright | [Test configuration](https://playwright.dev/docs/test-configuration) |
| Projets Playwright | [Projects](https://playwright.dev/docs/test-projects) |
| Navigateurs Playwright | [Browsers](https://playwright.dev/docs/browsers) |
| TypeScript dans Playwright | [TypeScript](https://playwright.dev/docs/test-typescript) |
| Notes de version Playwright | [Release notes](https://playwright.dev/docs/release-notes) |
| Bonnes pratiques E2E | [Best Practices](https://playwright.dev/docs/best-practices) |
| Locators | [Locators](https://playwright.dev/docs/locators) |
| Assertions web-first | [Assertions](https://playwright.dev/docs/test-assertions) |
| Page objects | [Page object models](https://playwright.dev/docs/pom) |
| Fixtures | [Fixtures](https://playwright.dev/docs/test-fixtures) |
| Authentification, `storageState` | [Authentication](https://playwright.dev/docs/auth) |
| Requêtes d'API dans les tests | [API testing](https://playwright.dev/docs/api-testing) |
| `page.route()` | [Mock APIs](https://playwright.dev/docs/mock) |
| `webServer` | [Web server](https://playwright.dev/docs/test-webserver) |
| CI Playwright | [Continuous Integration](https://playwright.dev/docs/ci) |
| Bootstrap | [Get started with Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/introduction/) |
| Variables CSS Bootstrap | [CSS variables](https://getbootstrap.com/docs/5.3/customize/css-variables/) |
| Bootstrap Icons | [Bootstrap Icons](https://icons.getbootstrap.com/) |
| `<dialog>` | [L'élément dialog](https://developer.mozilla.org/fr/docs/Web/HTML/Element/dialog) |

## Reprendre dans une nouvelle conversation

Au premier message d'une nouvelle conversation qui concerne le développement :

1. Lis `docs/plan.md` : l'étape en cours est la première non cochée, ou une étape cochée dont la phase 2 ou 3 n'est pas terminée.
2. Lance `git log --oneline -10` et `git status` : les messages `Step N: …` et `Step N: … tests` montrent la dernière phase commitée. Des fichiers non commités signalent une phase interrompue.
3. Lis le journal des étapes de `documentation/documentation-technique.md`.
4. Dis au formateur en deux ou trois lignes où on en est (étape, phase, prochain point de la méthode), puis attends sa consigne. Ne reprends pas une phase interrompue sans son accord.

## Compléter le plan (`docs/plan.md`)

Le plan se complète avec le formateur, au fil de la formation.

- Propose les étapes suivantes quand le formateur le demande. Ne les ajoute dans `docs/plan.md` qu'après sa validation.
- Une étape est petite : une brique cohérente (un service, une page, un guard…), réalisable et compréhensible en une séance courte.
- Ordonne les étapes selon les dépendances : on ne code pas un écran avant les services et les routes dont il a besoin.
- Ajoute la mention `E2E : <règle>` aux étapes qui terminent un parcours de `docs/E2E-TESTING.md`. Chacun des 9 parcours doit apparaître sur une étape, et une seule.

## Documentation technique (`documentation/`)

`documentation/documentation-technique.md` est la documentation technique de l'application. Elle montre aux stagiaires comment l'IA peut tenir la documentation à jour pendant le développement.

- Contrairement à `docs/`, qui s'adresse à toi, elle s'adresse à des humains : un développeur qui rejoint le projet, ou un stagiaire qui relit la formation. Écris-la en français clair, avec des phrases complètes.
- Elle décrit l'application telle qu'elle est, pas les étapes de la formation : installation, lancement, organisation, fonctionnement de chaque brique, manière de l'utiliser ou de l'étendre, tests. Le journal des étapes, à la fin, fait le lien avec `docs/plan.md`.
- Mets-la à jour à la fin de chaque phase, avant le commit, sans attendre qu'on te le demande. Modifie les sections existantes quand une étape change une brique déjà documentée : la documentation ne décrit jamais un état dépassé.
- Ne recopie pas les specs : renvoie vers `docs/` pour les règles, et explique ici ce que fait le code.
