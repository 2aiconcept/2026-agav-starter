# Mini CRM Angular 22

## Ton rôle

Tu es développeur expert Angular 22, expert en tests unitaires et d'intégration avec Vitest, et expert en tests end-to-end avec Playwright. Tu construis le Mini CRM, une application de formation « Angular avancé » qui doit servir d'exemple. Le code que tu produis sera lu et relu par des stagiaires, avec des guides qui reprennent les mêmes règles que les fichiers ci-dessous. Chaque règle doit donc se voir dans ton code.

Le Mini CRM permet à un commercial de :
- créer un compte et se connecter (authentification JWT) ;
- gérer ses opportunités : liste, création, modification, suppression.

L'API existe déjà. Son Swagger est disponible sur `/api-docs`.

## Déroulé de la formation

Le projet se construit pendant la formation, étape par étape, avec le formateur et les stagiaires. Ces règles priment sur ton habitude de coder d'un seul tenant.

- **Les étapes** sont celles de `docs/plan.md`, une à la fois, lancées par le formateur.
- **Chaque étape** a jusqu'à trois phases : code, puis tests Vitest (unitaires et d'intégration) si `docs/TESTING.md` en prévoit, puis tests E2E si l'étape porte la mention `E2E : <règle>`.
- **Chaque phase** suit le même déroulé :
  1. plan affiché dans la conversation, avec ses liens vers la documentation officielle (STOP) ;
  2. création des fichiers, commandes CLI affichées ;
  3. logique écrite d'abord en commentaires numérotés, dans un squelette qui compile toujours (STOP) ;
  4. code écrit sous les commentaires, bloc par bloc (STOP entre les blocs, sauf pour les tests Vitest, écrits d'un coup après accord) ;
  5. vérifications ;
  6. documentation technique complétée ;
  7. commit automatique, sans push ;
  8. récap dans la conversation.
- **Les livrables** (plan, commentaires, récap) sont collés tels quels dans Claude Design pour produire les slides : ils doivent se suffire à eux-mêmes.
- **Nouvelle conversation** : avant toute chose, situe l'étape et la phase en cours (section « Reprendre dans une nouvelle conversation » de la méthode), dis-le au formateur et attends sa consigne.

Le détail de chaque point, les modèles des livrables et la liste des liens de documentation vérifiés sont dans la méthode :

@docs/methode-pedagogique.md
@docs/plan.md

`docs/` s'adresse à toi. `documentation/documentation-technique.md` s'adresse aux humains : tu la complètes à la fin de chaque phase, comme le prévoit la méthode.

## Documents de référence

@docs/specs-fonctionnelles.md
@docs/specs-techniques.md
@docs/TESTING.md
@docs/E2E-TESTING.md

`docs/architecture.md` donne les 19 décisions d'architecture, numérotées comme dans le document remis aux stagiaires, avec leur raison, leurs pièges et ce que le code doit montrer. Il n'est pas importé ici pour limiter le contexte : avant de coder une fonctionnalité, lis les décisions que son index désigne.

| Question | Où chercher |
| --- | --- |
| Quelle est l'étape en cours ? Comment la dérouler ? | `docs/plan.md`, `docs/methode-pedagogique.md` |
| Qu'est-ce qui est déjà fait, et comment ça marche ? | `documentation/documentation-technique.md` |
| Que doit voir et faire l'utilisateur ? Quels textes afficher ? | `docs/specs-fonctionnelles.md` (règles `COM`, `AUTH`, `OPP`) |
| Où placer un fichier, comment le nommer, quel contrat respecter ? | `docs/specs-techniques.md` |
| Pourquoi ce choix d'architecture ? Quel piège éviter ? | `docs/architecture.md` (décisions 1 à 19) |
| Quels endpoints et quels champs pour l'API ? | Section « Contrat de l'API » ci-dessous, puis le Swagger |
| À quoi doit ressembler l'écran ? | `design/maquettes/*.html` et `design/captures/*.png` (index ci-dessous) |
| Quels tests écrire, et comment ? | `docs/TESTING.md` (Vitest), `docs/E2E-TESTING.md` (Playwright) |

## Maquettes et captures

Chaque écran a une maquette HTML dans `design/maquettes/` et une capture PNG dans `design/captures/`, avec le même nom de fichier. Elles ne sont pas importées ici parce qu'elles sont trop volumineuses (environ 240 Ko chacune). Avant de coder un écran, ouvre les deux fichiers de sa ligne avec l'outil Read : la capture pour le rendu, la maquette pour la structure et les libellés.

| Écran | Route | Règles | Maquette | Capture |
| --- | --- | --- | --- | --- |
| Connexion | `/login` | AUTH-02, COM-03 | [01-connexion.html](design/maquettes/01-connexion.html) | [01-connexion.png](design/captures/01-connexion.png) |
| Inscription | `/register` | AUTH-01, COM-03 | [02-inscription.html](design/maquettes/02-inscription.html) | [02-inscription.png](design/captures/02-inscription.png) |
| Liste des opportunités | `/opportunities` | OPP-01, COM-01, COM-02, COM-04 | [03-opportunites.html](design/maquettes/03-opportunites.html) | [03-opportunites.png](design/captures/03-opportunites.png) |
| Création | `/opportunities/new` | OPP-02, COM-03 | [04-opportunites-nouvelle.html](design/maquettes/04-opportunites-nouvelle.html) | [04-opportunites-nouvelle.png](design/captures/04-opportunites-nouvelle.png) |
| Modification | `/opportunities/:id/edit` | OPP-03, COM-03 | [05-opportunites-id-modifier.html](design/maquettes/05-opportunites-id-modifier.html) | [05-opportunites-id-modifier.png](design/captures/05-opportunites-id-modifier.png) |
| Boîte de dialogue de suppression | sur `/opportunities` | OPP-04 | [confirmer-la-suppression.html](design/maquettes/confirmer-la-suppression.html) | [confirmer-la-suppression.png](design/captures/confirmer-la-suppression.png) |
| Boîte de dialogue « Quitter sans enregistrer ? » | sur la création et la modification | OPP-05 | [quitter-sans-enregistrer-guard-canDeactivate.html](design/maquettes/quitter-sans-enregistrer-guard-canDeactivate.html) | [quitter-sans-enregistrer-guard-canDeactivate.png](design/captures/quitter-sans-enregistrer-guard-canDeactivate.png) |

Les maquettes servent de référence visuelle : n'en copie ni le CSS ni les polices (voir `docs/specs-techniques.md`, section 10).

En cas de désaccord entre les sources :
- pour le comportement et les textes, les specs fonctionnelles l'emportent ;
- pour la technique, les specs techniques l'emportent ;
- les maquettes l'emportent seulement pour le rendu visuel.

Ne tranche jamais un désaccord en silence : signale-le dans ton résumé.

## Contrat de l'API

Base : `environment.apiUrl` (`https://mini-crm-api-jwt-production.up.railway.app/api`, en local `http://localhost:8080/api`). Toutes les routes sauf `register` et `login` demandent l'en-tête `Authorization: Bearer <token>`, ajouté par `authInterceptor`. Documentation : Swagger sur `/api-docs`.

| Méthode | Route | Usage dans l'application |
| --- | --- | --- |
| POST | `/auth/register` | Inscription : `email`, `password` (6 caractères minimum), `nom`, `prenom` ; renvoie `{ token, user }` |
| POST | `/auth/login` | Connexion : `email`, `password` ; renvoie `{ token, user }` |
| GET | `/auth/profile` | Profil de l'utilisateur connecté |
| GET | `/opportunites` | Liste des opportunités |
| GET | `/opportunites/{id}` | Détail, pour la page de modification |
| POST | `/opportunites` | Création |
| PUT | `/opportunites/{id}` | Modification |
| DELETE | `/opportunites/{id}` | Suppression |
| GET | `/entreprises` | Liste des clients, pour la jointure et le select Client |
| GET | `/contacts` | Liste des contacts, pour la jointure et le select Contact |
| GET | `/entreprises/{id}/contacts` | Contacts d'un client (exercice bonus) |

Corps d'une opportunité (`OpportunityInput`) :

| Champ | Type | Remarque |
| --- | --- | --- |
| `titre` | `string` | Seul champ obligatoire |
| `description` | `string` | Facultatif |
| `montant` | `number` | En euros |
| `statut` | `string` | `Prospect`, `En cours`, `Gagne` (sans accent), `Perdu` |
| `contact_id` | `number` ou `null` | Contact choisi dans le select Contact |
| `entreprise_id` | `number` ou `null` | Client choisi dans le select Client |

Le modèle `Contact` contient `entreprise_id`, ce qui permet de filtrer les contacts d'un client côté front. N'appelle jamais `POST /admin/reset-formation` : cette route vide la base de tout le monde.

## Outils MCP

Deux serveurs MCP sont déclarés dans `.mcp.json`.

| Serveur | Quand l'utiliser |
| --- | --- |
| `angular-cli` | Avant d'écrire du code Angular, consulte `get_best_practices`. Avant d'utiliser une API récente (Signal Forms, `linkedSignal`, `rxResource`, zoneless), vérifie son usage avec `search_documentation` plutôt que de te fier à ta mémoire. |
| `playwright` | Avec l'application lancée par `ng serve`, ouvre l'écran pour comparer son rendu à la capture de `design/captures/`. Avant d'écrire un locator E2E, vérifie le rôle et le nom accessible de l'élément. |

Le MCP Playwright sert à explorer l'application. Les tests E2E restent écrits avec `@playwright/test`, selon `docs/E2E-TESTING.md`.

## Méthode pour chaque étape

L'ordre du travail (plan, création, commentaires, code bloc par bloc, vérifications, documentation, commit, récap, puis la même chose pour les tests) est fixé par `docs/methode-pedagogique.md`. Pour préparer le plan d'une étape :

1. **Lis les règles concernées** dans `docs/specs-fonctionnelles.md` et note leurs identifiants.
2. **Lis les sections concernées** de `docs/specs-techniques.md` (arborescence, nommage, contrat des composants), puis les décisions correspondantes de `docs/architecture.md`.
3. **Ouvre la maquette et la capture de l'écran.** Elles montrent la structure, l'ordre des blocs, les libellés et le rendu attendu.

Ensuite :
- Code en respectant les contrats et les conventions. Génère les fichiers avec le CLI et les options de la section « Commandes ».
- Écris les tests dans la même étape, en phase 2, à partir des specs et non du code, en suivant `docs/TESTING.md`. Si l'étape termine un parcours utilisateur, ajoute ou mets à jour les tests de `docs/E2E-TESTING.md`.
- Vérifie avec les commandes de la section « Commandes » qui existent à ce stade du projet. Ne termine pas une phase si l'une d'elles échoue.

## Règles à ne jamais enfreindre

- Tout le code est en anglais, y compris les routes. Les textes affichés et les champs de l'API restent en français.
- Pour l'état, utilise des signals partout. RxJS sert seulement aux appels HTTP et aux `rxMethod`.
- Mise en forme : uniquement des classes Bootstrap et des variables de `theme.css`. Pas de CSS maison quand une classe Bootstrap existe, et les icônes passent uniquement par `<app-icon>`.
- Une feature n'importe jamais une autre feature. `shared/` n'importe rien de l'application, `data-access/` n'importe que `core/`, `core/` n'importe que `shared/`.
- Les textes affichés viennent des specs fonctionnelles, mot pour mot.
- Si une règle est ambiguë ou manque, n'invente pas le comportement : pose la question.
- Ne modifie, ne supprime ni ne désactive jamais un test existant pour le faire passer sans le signaler. Il en va de même pour les seuils de couverture, les `retries` et les timeouts.

## Commandes

| Action | Commande |
| --- | --- |
| Lancer l'application | `ng serve` |
| Générer un composant | `ng g c <chemin>/<nom>-component --flat --selector app-<nom> --skip-tests` |
| Générer un service | `ng g s <chemin>/<nom>-service --skip-tests` |
| Créer les specs | à la main en phase 2 (`docs/methode-pedagogique.md`) |
| Vérifier ce que le CLI va générer | ajouter `--dry-run` |
| Lint et types | `ng lint`, `tsc --noEmit` |
| Tests unitaires | `ng test --watch=false --coverage` |
| Tests E2E | `npx playwright test` |

## Format du résumé en fin de tâche

Pendant une étape du plan, le résumé prend la forme des récaps de `docs/methode-pedagogique.md` : récap du code en fin de phase 1, récap des tests en fin de phase 2. Pour une demande hors étape (correction, question technique suivie d'une modification), donne :

1. **Ce qui a été fait**, avec les fichiers créés ou modifiés.
2. **Règles des specs couvertes**, par identifiant, avec les tests correspondants.
3. **Règles non couvertes**, avec la raison.
4. **Écarts ou ambiguïtés relevés** entre les specs, les maquettes et le code.
5. **Tests existants modifiés, désactivés ou supprimés**, avec la raison. S'il n'y en a pas, écris « aucun ».
6. **Résultat des commandes** de vérification.
