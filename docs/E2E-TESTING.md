# Tests end-to-end (Playwright)

Ce fichier dit quels tests E2E écrire dans ce projet, quand, et selon quelle méthode. Les tests unitaires et d'intégration relèvent de `docs/TESTING.md`.

Pendant la formation, ces tests s'écrivent en phase 3 de l'étape qui termine leur parcours, selon `docs/methode-pedagogique.md` : ce fichier fixe le contenu des tests, la méthode fixe l'ordre du travail.

Les stagiaires relisent tes tests avec une grille tirée de leur guide (section « Grille de relecture »). Chaque règle ci-dessous doit donc se voir dans le code.

## Méthode : partir des specs fonctionnelles

La source des tests E2E, ce sont les specs fonctionnelles (`docs/specs-fonctionnelles.md`). Un test E2E vérifie un parcours complet de l'utilisateur, du premier clic jusqu'au résultat visible. Il ne vérifie pas une page.

1. **Liste les parcours décrits dans la spec** : ce que l'utilisateur vient faire (s'inscrire, se connecter, créer, modifier, supprimer, se déconnecter), avec les identifiants des règles concernées.
2. **Garde les parcours critiques**, ceux dont la panne bloque l'utilisateur ou lui fait perdre des données.
3. **Écris un test par parcours.** Il va jusqu'au résultat que voit l'utilisateur. Au-delà de 10 étapes environ, découpe-le en plusieurs parcours.
4. **Ne refais pas en E2E ce que Vitest couvre déjà** : cas limites, validations champ par champ, calculs. L'E2E vérifie que la chaîne entière tient : interface, routes, guards, API.
5. **Cite l'identifiant de la règle dans le titre du test** : `test('OPP-02 creates an opportunity and shows it in the list', …)`.

Si la spec ne précise pas le résultat attendu d'un parcours, ne l'invente pas : signale-le dans ton résumé.

### Parcours attendus pour le Mini CRM

Environ 9 tests, exécutés en 1 à 2 minutes. Le parcours de connexion vérifie les deux cas, identifiants valides et identifiants invalides. Le parcours de suppression vérifie les deux issues, confirmée et annulée.

| Parcours | Règles | Résultat à vérifier |
| --- | --- | --- |
| Inscription | AUTH-01 | Le nouvel utilisateur est connecté et arrive sur la liste des opportunités |
| Connexion | AUTH-02 | Identifiants valides : arrivée sur la liste. Identifiants invalides : « E-mail ou mot de passe incorrect. » |
| Accès protégé | AUTH-03 | Un visiteur est redirigé vers la connexion, un utilisateur connecté ne peut pas revenir sur la connexion |
| Session conservée | AUTH-04 | Après `page.reload()`, l'utilisateur est toujours connecté, sur la même page, avec son nom dans l'en-tête |
| Création | OPP-02 | L'opportunité apparaît dans la liste et les totaux changent |
| Modification | OPP-03 | Les nouvelles valeurs s'affichent dans la liste |
| Suppression | OPP-04 | Confirmée : l'opportunité disparaît. Annulée : elle reste |
| Sortie d'un formulaire modifié | OPP-05 | La boîte de dialogue « Quitter sans enregistrer ? » s'ouvre. « Rester sur la page » garde la saisie |
| Déconnexion | AUTH-05 | Retour à la connexion, la liste n'est plus accessible |

## Structure du code

```text
e2e/
├── auth.setup.ts
├── fixtures.ts
├── pages/
│   ├── login-page.ts
│   ├── opportunity-list-page.ts
│   └── opportunity-form-page.ts
├── auth.spec.ts
└── opportunities.spec.ts
```

- Écris un `.spec.ts` par domaine fonctionnel, avec un `describe` par parcours.
- Crée un page object par écran, dans un fichier suffixé `-page.ts` et une classe suffixée `Page`.
  - Il expose les locators et les actions de l'utilisateur.
  - Il ne contient aucune assertion.
  - Ses locators sont initialisés dans le constructeur : depuis Playwright 1.65, les champs de classe suivent `useDefineForClassFields`, et un champ qui lit un paramètre du constructeur peut casser.
- Mets les éléments répétitifs dans `e2e/fixtures.ts`, avec `test.extend()` : la fixture `api`, les page objects (`listPage`) et les données créées par l'API (`opportunity`, créée avant le test et supprimée après).
- Le corps d'un test se lit comme le parcours : pas de sélecteur brut, et pas de `if`, car un test décrit un seul scénario connu à l'avance.
- Les URL à ouvrir (`page.goto()`) n'apparaissent que dans les page objects, par exemple dans une méthode `open()`, et reprennent les chemins définis dans `app.routes.ts`. Les tests naviguent par l'interface ou par ces méthodes, jamais avec une URL écrite en dur.

## Configuration attendue (`playwright.config.ts`)

- `webServer` démarre l'application.
- Un projet `setup` (`testMatch: /.*\.setup\.ts/`) se connecte une fois et enregistre l'état dans `playwright/.auth/user.json`.
- Le projet `chromium` dépend de `setup` et utilise ce `storageState`.
- Les projets `firefox` et `webkit` sont réservés à l'exécution de nuit.
- Options générales :
  - `forbidOnly: !!process.env.CI` ;
  - `retries` : 1 ou 2 en CI, 0 en local ;
  - `trace: 'on-first-retry'` ;
  - `fullyParallel: true` ;
  - reporter HTML.
- `use.baseURL` pointe vers l'application (`http://localhost:4200`).
- Les valeurs propres à l'environnement viennent de variables d'environnement, jamais écrites dans le code (voir « Environnement de recette ») :
  - `E2E_USER_EMAIL` et `E2E_USER_PASSWORD` : le compte de test ;
  - `E2E_API_URL` : l'API de recette.
- `playwright/.auth/` est ajouté au `.gitignore`.
- La version de `@playwright/test` est fixée dans `package.json`. Lis les notes de version avant chaque mise à jour : une version mineure peut contenir des changements cassants (la 1.65 en compte 11).

## CI et exécution

| Quand | Quoi | Durée visée |
| --- | --- | --- |
| Chaque pull request | Parcours critiques, Chromium seul | moins de 5 minutes |
| Chaque nuit, ou avant une release | Tous les parcours, Chromium, Firefox et WebKit | sans contrainte |

- En CI : Linux, `npx playwright install --with-deps chromium`, `forbidOnly`, 1 à 2 retries, rapport HTML publié comme artefact. Un échec bloque le merge.
- Quand la suite grossit, répartis-la sur plusieurs machines avec `--shard`.
- Débogage : `npx playwright test --ui` en local ; en CI, la trace enregistrée au premier retry s'ouvre avec `npx playwright show-trace`. Pour trouver un locator : `npx playwright codegen` ou le MCP Playwright.
- Les retries servent à obtenir une trace, pas à corriger : un test marqué « flaky » dans le rapport se corrige tout de suite.

## Environnement de recette

### La règle générale

Un test E2E passe par une vraie API : c'est ce qui le distingue d'un test Vitest, et c'est ce qui prouve que le front et le back fonctionnent ensemble. Mais il ne tourne jamais sur l'API de production d'une vraie application, pour deux raisons :
- les tests créent, modifient et suppriment des données, et ils abîmeraient celles des vrais utilisateurs ;
- les données de production changent sans cesse, ce qui rend les résultats imprévisibles.

En entreprise, les tests E2E tournent donc sur un environnement de recette : le même code que la production, avec une base à part.

### Dans ce projet

L'API Railway du Mini CRM est une API de formation. Elle n'a pas de vrais utilisateurs, et ses données de démo se réinitialisent chaque dimanche. Malgré le mot `production` dans son adresse, elle sert d'**environnement de recette** pour les tests E2E.

| Variable | Valeur |
| --- | --- |
| `E2E_API_URL` | `https://mini-crm-api-jwt-production.up.railway.app/api` |
| `E2E_USER_EMAIL` | `user@test.com` (compte de démo publié par l'API) |
| `E2E_USER_PASSWORD` | `password123` |

### Conséquence : une base partagée

La base est commune à tous les comptes et à tous les stagiaires. Pendant un test, d'autres personnes, ou d'autres tests lancés en parallèle (`fullyParallel: true`), peuvent ajouter, modifier ou supprimer des opportunités.
- Un test retrouve ses propres données par leur titre unique, jamais par leur position ni par leur nombre total.
- Les vérifications sur les totaux de la liste (OPP-02, OPP-04) peuvent être faussées par l'activité des autres. Si un test devient instable pour cette raison, signale-le dans ton résumé plutôt que d'augmenter les `retries`.
- N'appelle jamais `POST /admin/reset-formation` : cette route vide la base de tout le monde.

## Règles d'écriture

### Locators, par ordre de préférence

1. `getByRole` avec le nom accessible.
2. `getByLabel`.
3. `getByText`.
4. `getByTestId`, en dernier recours.

Pour viser un élément dans une zone, chaîne et filtre les locators : `getByRole('row').filter({ hasText: title }).getByRole('button', { name: 'Supprimer' })`.

Quand un bouton porte le même nom qu'un autre bouton de la page, cherche-le dans sa zone. Par exemple, la confirmation de suppression (OPP-04) se cherche dans la boîte de dialogue : `page.getByRole('dialog').getByRole('button', { name: 'Supprimer' })`. Fais de même pour les boutons de OPP-05.

Interdits : sélecteurs CSS, XPath, `.nth()` et `.first()` pour désigner un élément métier. Si un élément n'a pas de nom accessible, corrige d'abord l'application (`aria-label`, `<label>`) et signale-le, plutôt que d'ajouter un `data-testid`.

### Assertions

- Utilise uniquement des assertions web-first, avec `await` : `toBeVisible()`, `toHaveText()`, `toHaveURL()`, `toHaveCount()`.
- N'écris jamais `expect(await locator.isVisible())`.
- Vérifie ce que voit l'utilisateur : un texte, une ligne de tableau, un titre de page.
- Reprends mot pour mot les textes entre « guillemets » des specs.
- Montants (COM-02) : Angular les affiche avec des espaces insécables. Utilise une regex, par exemple `/12\s000\s€/`, plutôt que `'12 000 €'` tapé avec des espaces ordinaires.

### Attente

Aucun `page.waitForTimeout()`. Après une action, attends un résultat visible : un titre de page, une ligne, un message. Pour une URL, utilise une regex (`toHaveURL(/\/opportunities$/)`) plutôt qu'un chemin complet écrit en dur.

### Connexion

- Les tests démarrent connectés, grâce au `storageState`.
- Seuls les tests du parcours d'authentification démarrent sans état : `test.use({ storageState: { cookies: [], origins: [] } })`.

### Données

- L'API est sur un autre domaine que l'application, et le token JWT est stocké dans le `localStorage`, pas dans un cookie. La fixture `request` n'est donc pas authentifiée. Crée dans `e2e/fixtures.ts` une fixture `api` :
  - elle obtient un token par `POST /auth/login` avec le compte de test ;
  - elle renvoie un contexte `request.newContext({ baseURL: process.env.E2E_API_URL, extraHTTPHeaders: { Authorization: 'Bearer <token>' } })`.
- Crée les données nécessaires avec cette fixture `api`, jamais par l'interface. Par exemple, pour tester une suppression, crée l'opportunité par l'API puis supprime-la par l'interface.
- Rends les données uniques par test, par exemple un titre qui contient `Date.now()`.
- Supprime ce que le test a créé.
- Ne suppose jamais le contenu de la base.
- Inscription (AUTH-01) : chaque exécution crée un vrai compte, et l'API ne permet pas de supprimer un utilisateur. Utilise un e-mail unique, par exemple `e2e-${Date.now()}@test.local`, et uniquement sur l'environnement de recette.
- Données créées par l'API : utilise les champs de l'API tels quels (`titre`, `montant`, `statut`, `entreprise_id`, `contact_id`).

### API simulée

Les parcours nominaux utilisent la vraie API, sur l'environnement de recette décrit plus haut. `page.route()` n'est autorisé que dans deux cas :
- les erreurs serveur, les coupures réseau et les réponses lentes ;
- les services tiers.

Ces tests sont regroupés dans un `describe('when the API fails')` ou équivalent.

## Vérifications avant de terminer

- `npx playwright test` passe entièrement en local.
- Chaque nouveau test a été vu en échec au moins une fois : casse temporairement l'application (renomme un bouton, change une route), constate que le test échoue avec un message clair, puis restaure le code.
- `tsc --noEmit` passe, et la règle ESLint `no-floating-promises` ne signale aucune promesse non attendue.

### Grille de relecture

Les stagiaires relisent tes tests avec cette grille, tirée de leur guide. Vérifie chaque ligne avant de terminer.

| À vérifier | Bon signe | Mauvais signe |
| --- | --- | --- |
| Choix des parcours | Chaque test cite une règle de la spec et va jusqu'au résultat visible | Un test par page, ou des cas limites déjà couverts par Vitest |
| Locators | `getByRole`, `getByLabel`, `getByText` | Classes CSS, XPath, `.nth()` |
| Assertions | `await expect(locator).toBeVisible()` | `isVisible()` dans un `expect`, `await` manquant |
| Attente | Aucune pause | `waitForTimeout()` |
| Connexion | Projet `setup` et `storageState` | Formulaire de connexion rempli dans chaque test |
| Données | Créées par l'API, uniques, nettoyées | Supposées présentes en base, ou partagées entre tests |
| API simulée | Seulement pour les erreurs et les services tiers | Parcours nominal simulé |
| Structure | Test lisible comme un parcours, détails dans les page objects | Test long, plein de sélecteurs et de `if` |

## Interdit sans le signaler explicitement dans ton résumé

- Modifier l'assertion d'un test existant ou supprimer un test.
- Laisser un `test.only`, un `test.skip` ou un `test.fixme`. Un `test.fixme()` n'est accepté que pour un test instable qu'on ne peut pas corriger tout de suite, avec la raison en commentaire.
- Augmenter les `retries` ou les timeouts pour faire passer un test.
- Simuler l'API dans un parcours nominal.
- Ajouter un `data-testid` au lieu de corriger l'accessibilité de l'application.

## Dans le résumé de fin de tâche

Utilise le format défini dans `CLAUDE.md`. Pour les tests E2E, ajoute :
- les parcours couverts, par identifiant, avec le test correspondant ;
- les corrections d'accessibilité faites dans l'application ;
- le résultat de `npx playwright test`.
