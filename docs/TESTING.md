# Tests unitaires et d'intégration (Vitest)

Ce fichier dit quels tests écrire dans ce projet, quand, et selon quelle méthode. Il ne couvre pas les tests end-to-end (Playwright), qui ont leur propre fichier.

## Quand écrire les tests

- Chaque fonctionnalité, composant, service, guard ou fonction livré est accompagné de ses tests, dans la même étape du plan. Ils sont écrits en phase 2, juste après le commit du code, et ont leur propre commit (`docs/methode-pedagogique.md`).
- Chaque correction de bug commence par un test qui reproduit le bug. Lance-le et constate qu'il échoue, puis corrige le code. Si un numéro de ticket est connu, cite-le dans le titre du test, après l'identifiant de la règle : `it('OPP-01 keeps the total when a company is missing (#42)')`.
- Une tâche n'est terminée que lorsque `ng test --watch=false` passe entièrement. Ne termine jamais une tâche avec un test en échec.

## Méthode : partir des specs fonctionnelles

Les specs fonctionnelles du projet (`docs/specs-fonctionnelles.md`) sont la source des tests. Le code que tu viens d'écrire n'en est jamais la source : un test déduit du code valide aussi ses bugs.

Applique ces étapes à chaque fonctionnalité, avant d'écrire le premier test.

1. **Lis la section de la spec qui correspond à la fonctionnalité.** Relève chaque règle, chaque action possible de l'utilisateur, chaque message affiché et chaque cas d'erreur décrit, avec son identifiant.
2. **Transforme chaque élément relevé en comportement testable**, formulé comme une phrase vérifiable : « la suppression demande une confirmation », « le total par statut additionne les montants ».
3. **Classe ces comportements par risque.** Teste d'abord ce qui casserait sans que personne ne le voie : calculs, règles métier, guards, authentification, envoi du token, données envoyées à l'API.
4. **Choisis le niveau le plus bas qui prouve chaque comportement :**
   - une règle de calcul se teste en unitaire ;
   - une action de l'utilisateur sur une page se teste en intégration ;
   - un comportement propre au navigateur se teste en Browser Mode ;
   - un parcours complet relève de l'E2E, hors de ce fichier.
5. **Couvre trois cas par comportement** : le cas nominal, les cas limites (liste vide, valeur absente, valeur à la frontière) et le cas d'erreur (API en échec, saisie invalide). Si la spec ne dit rien d'un cas limite ou d'erreur, ne choisis pas le comportement à sa place : signale le manque dans ton résumé.
6. **Prends les valeurs attendues dans la spec**, ou écris-les en dur. Ne les recalcule jamais avec la même logique que le code testé.
7. **Relie chaque test à la spec.** Le `describe` ou le titre du test cite l'identifiant de la règle vérifiée : `describe('OPP-04 delete an opportunity')`.
8. **Vérifie que le test peut échouer.** Pour la logique métier, les guards et les tests de bug, casse temporairement le code testé, constate que le test passe au rouge, puis restaure le code.

### Quand la spec et le code ne disent pas la même chose

- Si le code ne respecte pas la spec, le test suit la spec. Il échoue, et tu corriges le code.
- Si la spec est ambiguë ou incomplète, n'invente pas la règle. Pose la question, ou écris le test sur ce qui est certain et signale le reste.
- Si une spec change, mets à jour les tests qui citent ses identifiants dans la même tâche que le code.

## Quel test pour quel fichier

| Fichier | Type | À vérifier | Nombre indicatif |
| --- | --- | --- | --- |
| Fonction pure `*-util.ts` | Unitaire, sans `TestBed` | Chaque règle et les cas limites | 3 à 6 |
| Pipe `*-pipe.ts` | Unitaire, avec `it.each` | Chaque format et la valeur vide | 1 à 3 |
| Guard, interceptor, `session-service.ts`, `confirm-dialog-service.ts` | Unitaire, avec `TestBed.runInInjectionContext` si `inject()` est utilisé | Chaque branche | 2 à 4 |
| Service API `*-api-service.ts` | Intégration avec `provideHttpClientTesting` et `HttpTestingController` | URL, verbe HTTP et corps de chaque méthode | 1 par méthode |
| Store `*-store.ts` | Intégration avec une fausse API fournie par injection | Chaque méthode, en succès et en erreur, via les signals exposés | 2 par méthode |
| Page `page-*-component.ts` | Intégration : vrai template, vrais composants enfants, vrai store, fausse API | Chaque action décrite dans la spec, et les états chargement, vide et erreur | 4 à 8 |
| Composant de présentation | Intégration, seulement s'il contient de la logique (validation de formulaire, calcul d'affichage) | Ce que le test de la page ne couvre pas déjà | 0 à 4 |
| Layout, shell, header, nav, en-têtes de section, icône, cartes d'affichage | Aucun test dédié | Couverts par les tests des pages et les tests E2E (AUTH-05, COM-04) | 0 |

L'effort principal porte sur les tests d'intégration des pages et du store : ce sont eux qui attrapent les régressions qu'un utilisateur verrait. Les fonctions pures ont une couverture unitaire complète. Le Browser Mode reste rare.

Ordre de grandeur pour le Mini CRM : environ 70 tests Vitest, exécutés en moins de 30 secondes.

## Ce qu'on ne teste pas

- Les constantes, les modèles et les types.
- `app.config.ts` et les fichiers `*.routes.ts`.
- Les templates sans logique.
- Le comportement d'Angular lui-même.
- Les méthodes privées et l'ordre des appels internes.

## Règles d'écriture propres au projet

- Titres en anglais, au présent, sans « should », précédés de l'identifiant de la règle vérifiée : `it('OPP-01 counts opportunities by status')`. Pour une fonction pure, l'identifiant peut aussi figurer dans le `describe` : `describe('OPP-01 computeStats')`.
- Pas de `if` ni de boucle dans un test : pour plusieurs cas, utilise `it.each`.
- Un fichier `.spec.ts` par fichier source qui a de la logique. Pas de spec qui couvre plusieurs fichiers source, pas de fichier source réparti dans plusieurs specs.
- Un `describe` par méthode ou par comportement : `describe('remove')` dans le spec du store, `describe('when the API fails')` dans celui d'une page.
- Au-delà de 200 à 300 lignes, découpe le code, pas le test : un spec trop long signale un fichier source qui fait trop de choses.
- Chaque test est indépendant : il passe seul, dans n'importe quel ordre. Crée les données et le `TestBed` dans `beforeEach` ou dans le test, jamais dans une variable partagée qu'un test modifie.
- Un comportement par test, en trois temps : préparer, agir, vérifier.
- Données de test créées par les fabriques de `src/testing/*-factory.ts`, par exemple `createOpportunity({ statut: 'Gagne' })`. Les faux services réutilisés vont aussi dans `src/testing/`.
- Les données de test reprennent les champs de l'API tels quels, sans les traduire, comme les modèles de `data-access/` : `titre`, `description`, `montant`, `statut` (`'Prospect' | 'En cours' | 'Gagne' | 'Perdu'`), `entreprise_id`, `contact_id`.
- Textes affichés : reprends mot pour mot les textes entre « guillemets » des specs.
- Montants (COM-02) : Angular sépare les milliers et le symbole € par des espaces insécables. Compare un texte normalisé, avec un utilitaire `normalizeSpaces()` de `src/testing/`, ou utilise une regex. N'écris jamais `'12 000 €'` avec des espaces ordinaires.
- Mocks et espions : remplace seulement ce qui sort de l'unité testée (l'API, le temps, le navigateur).
  - Faux services fournis par injection (`{ provide: X, useValue: fake }`) et typés avec `satisfies Partial<X>` ou `Mocked<X>`. Utilise `vi.mock()` seulement si l'injection est impossible, et toujours au niveau racine du fichier : depuis Vitest 5, un `vi.mock()` placé dans un bloc lève une erreur.
  - `vi.fn()` pour une fausse méthode, `vi.spyOn()` pour observer une méthode existante (`vi.spyOn(router, 'navigate')`), `vi.when()` pour un résultat qui dépend des arguments.
  - Depuis Vitest 5, `clearMocks` vaut `true` : l'historique des appels est vidé avant chaque test. Pour restaurer une méthode espionnée, active `restoreMocks: true` ou déclare l'espion avec `using`. Ne vérifie jamais un appel déclenché dans `beforeAll` : le test déclenche lui-même l'appel qu'il vérifie.
  - Vérifie les arguments utiles : `toHaveBeenCalledWith(42)` plutôt que `toHaveBeenCalled()`.
- Assertions sur ce que voit l'utilisateur ou sur la valeur retournée. Vérifier qu'un mock a été appelé ne suffit que si l'appel lui-même est le comportement attendu (requête HTTP, navigation).
- Composants :
  - attends `await fixture.whenStable()` après chaque changement d'état, sans appeler `fixture.detectChanges()` ;
  - fixe les inputs avec `fixture.componentRef.setInput()` ;
  - modifie un signal avec `.set()`, puis attends `whenStable()` ;
  - vérifie un output en t'y abonnant (`component.save.subscribe(spy)`) ou depuis un composant hôte de test ;
  - lis le DOM par texte, rôle ou libellé, pas par classe CSS ;
  - en Browser Mode, utilise `expect.element(...)`, qui réessaie jusqu'à ce que le DOM corresponde.
- Services HTTP : ne simule pas `HttpClient`. Fournis `provideHttpClient()` puis `provideHttpClientTesting()`, vérifie les requêtes avec `HttpTestingController` et appelle `http.verify()` dans `afterEach`.
- Store : fournis-le dans le `TestBed` avec une fausse API, appelle ses méthodes (`store.load()`, `store.remove(id)`), puis lis ses signals (`store.rows()`, `store.error()`).
- Guards et fonctions qui utilisent `inject()` : exécute-les dans `TestBed.runInInjectionContext(() => guestGuard(route, state))`. Pour une navigation réelle avec ses guards, utilise `RouterTestingHarness`.
- Fonctions pures (`formatRows`, `computeStats`) : test direct, sans `TestBed`.
- Asynchrone :
  - pas de `fakeAsync`, `tick` ni `waitForAsync` ;
  - utilise `async`/`await` et les fake timers de Vitest, dans leurs variantes `Async` (`vi.advanceTimersByTimeAsync()`, `vi.runAllTimersAsync()`, ou `vi.setTimerTickMode('nextTimerAsync')`) ;
  - convertis un observable en promesse avec `firstValueFrom()` ;
  - attends toujours `expect(promise).resolves` et `.rejects` : depuis Vitest 5, une assertion asynchrone non attendue fait échouer le test ;
  - ne simule pas `requestAnimationFrame` ;
  - appelle `vi.useRealTimers()` dans `afterEach`.
- Snapshots : uniquement `toMatchInlineSnapshot()`, sur des sorties courtes et stables (le tableau produit par `formatRows()`, un message construit). Jamais de snapshot du HTML d'un composant. Un snapshot mis à jour avec `-u` se relit ligne par ligne.

## Interdit sans le signaler explicitement dans ton résumé

- Modifier l'assertion ou la valeur attendue d'un test existant. Explique s'il s'agit d'une régression corrigée dans le code ou d'un changement de comportement voulu.
- Supprimer un test.
- Mettre à jour des snapshots avec `-u`.
- Laisser un `.skip`, un `.only` ou un `.todo`. `it.only` et le filtre `-t` servent seulement en local, pendant le développement.
- Relancer un test instable jusqu'à ce qu'il passe : un test instable se corrige tout de suite, ou se supprime en le signalant.
- Baisser le seuil de couverture ou exclure des fichiers de la couverture.

## Couverture et performance

- Seuil de couverture de 80 % sur `src/app/features/` et `src/app/core/auth/`. Pas de seuil global.
- La suite complète doit tourner en moins de 2 minutes en CI. Si un test est lent, déplace la vérification au niveau inférieur : une règle de calcul vérifiée dans un test de page devient un test unitaire.
- Le Browser Mode est réservé aux composants dont le rendu dépend vraiment du navigateur (`<dialog>`, focus).
- En CI : `ng test --watch=false --coverage`, un cache des dépendances, et `--shard` quand la suite grossit. Depuis Vitest 5, les rapports sont écrits sous `.vitest/`, à ajouter au `.gitignore`.
- La couverture sert à trouver le code jamais exécuté, pas à viser un chiffre.

## Grille de relecture

Les stagiaires relisent tes tests avec cette grille, tirée de leur guide. Vérifie chaque ligne avant de terminer.

| Signe d'un test faible | Ce qui est attendu |
| --- | --- |
| Le titre décrit le code (`calls computeStats`) | Un titre tiré de la spec fonctionnelle, avec son identifiant |
| L'assertion vérifie un mock (`toHaveBeenCalled()`) alors que le résultat visible est vérifiable | Une assertion sur ce que voit l'utilisateur ou sur la valeur retournée |
| La valeur attendue est recalculée avec la même logique que le code | Une valeur attendue écrite en dur ou prise dans la spec |
| Seul le cas nominal est testé | Les cas limites et le cas d'erreur |
| Un test existant a été modifié pour passer | L'explication dans le résumé : régression ou changement voulu |
| Un snapshot a été mis à jour, ou un `.skip` ajouté | La justification dans le résumé |

## Dans le résumé de fin de tâche

Utilise le format défini dans `CLAUDE.md`. Pour les tests Vitest, ajoute :
- les tests ajoutés, par fichier, avec les comportements couverts ;
- le résultat de `ng test --watch=false --coverage`, avec la couverture de `features/` et de `core/auth/`.
