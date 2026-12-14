# Mini CRM : décisions d'architecture

Ce fichier donne les décisions d'architecture du projet, avec leur raison et les pièges à éviter. Il complète `docs/specs-techniques.md`, qui fixe l'arborescence, les noms et le contrat de chaque fichier. Il ne le répète pas : en cas d'écart sur un point technique, `docs/specs-techniques.md` l'emporte, et tu signales l'écart dans ton résumé.

Les stagiaires ont reçu un document d'architecture qui présente ces 19 décisions, numérotées de la même façon. Ils relisent ton code avec ce document à côté. Chaque décision doit donc se voir dans le code, et quand tu t'écartes d'une décision, cite son numéro dans ton résumé.

## Comment utiliser ce fichier

- Avant de coder une fonctionnalité, lis les décisions qui la concernent (index ci-dessous).
- La ligne « Raison » sert à appliquer la décision dans un cas qu'elle ne prévoit pas. Si la raison ne suffit pas à trancher, pose la question.
- La ligne « À montrer » dit ce que les stagiaires doivent pouvoir retrouver dans le code. Ne la contourne pas par une solution plus courte.
- Les extraits de code sont les modèles validés : suis leur forme.

| Fonctionnalité | Décisions |
| --- | --- |
| Authentification, session, guards | 1, 3, 19 |
| Modèles et services API | 2, 5 |
| Store et chargement des données | 6, 7, 8, 9, 10 |
| Liste des opportunités | 4, 6, 11, 17 |
| Formulaire, création, modification | 11, 12, 13, 14, 17, 18 |
| Mise en page, en-tête, composants partagés | 15, 17, 18, 19 |
| Lint et règles d'import | 16 |

## Zones et flux de données

- 4 zones : `core/`, `shared/`, `data-access/`, `features/`. Rôles et règles d'import : `docs/specs-techniques.md`, section 2.
- Les imports ne vont que vers le bas. Une feature n'importe jamais une autre feature : c'est ce qui permet aux stagiaires d'ajouter la feature Contacts en TP sans toucher à Opportunités.
- Chaque couche a un seul rôle. Ne mélange pas les rôles :

| Couche | Fait | Ne fait pas | Outils |
| --- | --- | --- | --- |
| Service API (`data-access/`) | Appelle l'API, renvoie des `Observable` | Garder un état | `HttpClient` |
| SignalStore (feature) | Tient l'état partagé : listes, chargement, erreurs, lignes, stats | Afficher, naviguer | `withState`, `withComputed`, `withMethods`, `rxMethod`, `tapResponse`, `patchState` |
| Page (`page-`) | Relie le store et le router à l'écran, charge les données propres à la page | Contenir la logique métier | lecture du store, `rxResource` |
| Composant de présentation | Affiche, émet les actions | Injecter un store ou un service métier | `input()`, `output()`, `model()`, `computed()`, `linkedSignal()` |

Les données descendent de l'API vers les composants. Les actions de l'utilisateur remontent par `output()` jusqu'à la page, qui appelle les méthodes du store.

## Décisions

### 1. `AuthApiService` séparé de `SessionService`

- **Décision** : `auth-api-service.ts` fait seulement les appels HTTP, sans état. `session-service.ts` garde la session : `token` et `user` en signals, `isLoggedIn` en `computed`, `localStorage`, `logout()`.
- **Raison** : même règle que pour toutes les entités (un `-api-service` sans état, l'état ailleurs), et les tests remplacent l'API sans toucher à la session.
- **Nommage** : tous les services portent le suffixe `-service`, même si le CLI v20+ génère `session.ts`. C'est un écart volontaire : le rôle d'un fichier se lit sans l'ouvrir.

### 2. Les modèles de l'API dans `data-access/`

- **Décision** : `Opportunity`, `Contact`, `Company` vont dans `data-access/`. Les modèles de vue d'un écran (`OpportunityRow`, `OpportunitiesStats`) vont dans `features/<feature>/<feature>-view-model.ts`.
- **Raison** : Opportunités a besoin de `Contact` pour la jointure. S'il était dans `features/contacts/`, une feature importerait une autre feature.

### 3. Connexion et inscription : deux routes, deux pages autonomes

- **Décision** : `/login` et `/register` sont deux routes simples, sans composant de layout de route. Chaque page utilise directement `<app-layout-1>` et y projette `<app-auth-presentation main />` et son formulaire en `aside`.
- **Raison** : chaque formulaire a sa propre adresse, sans niveau de route inutile.
- **Piège** : ne recrée pas un composant `auth-layout` partagé par les deux pages. Il a été supprimé (décision 19).

### 4. Le pipe `statusLabel`

- **Décision** : l'API renvoie `Gagne` sans accent. Le pipe `statusLabel` affiche « Gagné ». La valeur envoyée à l'API reste `Gagne`.
- **Raison** : un pipe transforme une valeur pour l'affichage sans modifier la donnée.
- **Emplacement** : dans `features/opportunities/`, pas dans `shared/`, car il dépend du type métier `OpportunityStatus`.

### 5. Les statuts en objet `as const`

- **Décision** : `OPPORTUNITY_STATUS` en `as const` et le type union `OpportunityStatus`. Jamais d'`enum`.
- **Raison** : même usage qu'un enum (`OPPORTUNITY_STATUS.InProgress`), compatible directement avec le JSON de l'API, et aucun code généré à l'exécution.

### 6. Les fonctions pures dans des fichiers `-util.ts`

- **Décision** : `formatRows()` et `computeStats()` sont des fonctions pures, appelées par les `computed` du store. Toute logique qui peut sortir d'un composant ou du store va dans un `-util.ts`.
- **Raison** : elles se testent sans `TestBed`, sans store et sans HTTP, et le store reste lisible. Même principe que les pipes : la logique dans une fonction pure, l'outil Angular ne fait que l'appeler.

### 7. Trois appels HTTP, pas un par ligne

- **Décision** : le store charge en parallèle les opportunités, les entreprises et les contacts avec `forkJoin`, puis `formatRows()` fait la jointure avec des `Map` par `id`.
- **Raison** : un appel par ligne serait le problème « N+1 ».
- **Piège** : mets `catchError(() => of([]))` sur entreprises et contacts, pas sur opportunités. Le tableau s'affiche alors même si l'un des deux échoue (OPP-01), et seul l'échec des opportunités remplit `error`.

### 8. Le store garde les données brutes

- **Décision** : l'état contient `opportunities`, `companies` et `contacts`. `rows` et `stats` sont des `computed`.
- **Raison** : après un ajout, une modification ou une suppression, on met à jour `opportunities` seulement, et tout le reste se recalcule. Le formulaire réutilise `companies` et `contacts` sans nouvel appel.
- **Piège** : ne stocke jamais `rows` ou `stats` dans l'état, et ne recharge pas toute la liste après une écriture.

### 9. Les opérateurs RxJS du store

- **Décision** : `switchMap` pour charger, `concatMap` pour supprimer, `tapResponse` pour les erreurs.
- **Raison** : seul le dernier chargement compte, alors que les suppressions doivent passer dans l'ordre. `tapResponse` gère l'erreur sans terminer le flux : `rxMethod` continue de fonctionner après une erreur.
- **Piège** : un `catchError` mal placé termine le flux de `rxMethod`, et les appels suivants ne font plus rien.

### 10. Le store fourni par les routes de la feature

- **Décision** : `providers: [OpportunitiesStore]` sur la route parente de `opportunities.routes.ts`. Jamais `providedIn: 'root'`.
- **Raison** : le store n'est créé qu'au chargement de la feature, en lazy avec elle, et il est partagé par la liste et les deux formulaires.

### 11. Pages intelligentes, composants de présentation

- **Décision** : les pages parlent au store et au router. Les composants de présentation ne reçoivent que des `input()` (ou `model()`) et n'émettent que des `output()`.
- **Raison** : `form-opportunity` sert à l'ajout et à la modification sans savoir lequel des deux il fait. Les composants de présentation se testent sans store ni API.

### 12. Listes Client et Contact dépendantes

- **Décision** : le select Client affiche les noms des entreprises et envoie l'`id`. Le select Contact est désactivé tant qu'aucun client n'est choisi, puis ne propose que les contacts de ce client. Changer de client remet le contact à `null`.
- **Implémentation** : `[ngValue]` sur les options ; `contactId` en `linkedSignal` de source `companyId` ; `companyContacts` en `computed` qui filtre les contacts déjà chargés sur `entreprise_id`.
- **Piège** : `[value]` transformerait l'`id` en texte, et l'API recevrait `"1"` au lieu de `1`.
- **Hors périmètre** : la variante avec `GET /entreprises/{id}/contacts` et un `rxResource` est un exercice bonus des stagiaires. Ne l'implémente pas.

### 13. Le récapitulatif en direct

- **Décision** : sur la page de modification, le récapitulatif se met à jour pendant la saisie, sans `subscribe` ni `valueChanges`.
- **Raison** : `[formField]` écrit dans le signal du formulaire à chaque frappe, et tout ce qui le lit se met à jour seul (le `computed` du récapitulatif, le bandeau, la validation).
- **À montrer** : les trois niveaux de liaison, chacun à sa place :
  1. `[formField]` entre un champ et le signal du formulaire ;
  2. `[(draft)]` avec `model()` entre le formulaire et la page ;
  3. le `computed()` du récapitulatif, qui ne fait que lire.

### 14. Le guard « modifications non enregistrées »

- **Décision** : un seul `CanDeactivateFn<HasUnsavedChanges>`, appliqué aux routes de création et de modification. Les deux pages implémentent `hasUnsavedChanges()` avec la même condition, `f().dirty()`.
- **Bandeau** : « Saisie en cours, non enregistrée » en création, « Modifications non enregistrées » en modification.
- **Boîte de dialogue** : celle de `ConfirmDialogService`, jamais `alert()` ni `confirm()` du navigateur.
- **Emplacement** : dans `features/opportunities/`, car il dépend des pages de la feature. `authGuard` protège toute l'application, il va dans `core/`. Aucun guard dans `data-access/`.
- **Pièges** :
  - remets l'état « modifié » à `false` avant de naviguer après un enregistrement réussi, sinon le guard s'ouvre (OPP-05) ;
  - garde `canceledNavigationResolution: 'computed'` dans `provideRouter`, pour que l'historique reste correct quand l'utilisateur reste sur la page ;
  - la fermeture d'onglet et le rechargement ne passent pas par le router. Ne les gère pas : seul `beforeunload` les couvre, et ce n'est pas demandé par la spec.

```ts
// features/opportunities/unsaved-changes-guard.ts
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = component =>
  !component.hasUnsavedChanges() ||
  inject(ConfirmDialogService).confirm({
    title: 'Quitter sans enregistrer ?',
    message: 'Vos modifications seront perdues.',
    confirmLabel: 'Quitter sans enregistrer',
    cancelLabel: 'Rester sur la page',
    danger: true,
  });
```

### 15. Bootstrap par variables CSS

- **Décision** : Bootstrap 5.3, personnalisé uniquement par les variables `--bs-*` de `theme.css`, avec le moins possible de CSS maison.
- **Pièges** :
  - changer `--bs-primary` ne recolore pas `.btn-primary`, car Bootstrap fige les couleurs des boutons à la compilation. Redéfinis aussi les variables `--bs-btn-*` dans `theme.css` ;
  - n'utilise pas les classes `.modal`, qui demandent le JavaScript de Bootstrap. `showModal()` sur `<dialog>` gère nativement le focus, la touche Échap et le fond assombri.

### 16. Contrôle de l'architecture avec ESLint

- **Décision** : les règles d'import sont vérifiées par `eslint-plugin-boundaries`, installé avec `eslint-import-resolver-typescript`.
- **Raison** : la règle « une feature n'importe jamais une autre feature » devient vérifiable par `ng lint`.
- **Configuration** : syntaxe v7 (`boundaries/dependencies`, option `policies`), avec les mêmes règles que `docs/specs-techniques.md`, section 2. Une feature peut importer ses propres fichiers, jamais ceux d'une autre feature.
- **Piège** : le document des stagiaires montre une configuration dans l'ancienne syntaxe (`boundaries/element-types`, option `rules`), encore acceptée par la v7 mais dépréciée. Ne la recopie pas.
- **Si le plugin ne s'installe pas avec ESLint 10** : utilise `no-restricted-imports` avec les mêmes règles, et signale-le.

### 17. Quand créer un composant

- **Décision** : crée un composant quand une partie de l'écran est réutilisée, **ou** quand elle a sa propre responsabilité et sa propre logique. N'en crée pas pour un simple habillage : une classe Bootstrap suffit.
- **Décisions déjà prises** (ne les change pas) :

| Élément | Décision | Raison |
| --- | --- | --- |
| `shell`, `header`, `nav`, `user-connected` | Composants dans `core/layout/` | Responsabilité propre, même s'ils ne servent qu'une fois |
| `top-section-title`, `top-section-return` | Deux composants dans `shared/` | Deux formes fixes plutôt qu'un composant à options ; leurs inputs ne portent que du contenu |
| `icon` | Un seul composant dans `shared/`, avec `icons-names.ts` | Adaptateur : changer de bibliothèque ne touche que `icons-names.ts`. Les templates utilisent des noms métier (`delete`), pas des noms de dessin (`trash3`). |
| `card-opportunity-summary` | Composant dans la feature | Logique propre (noms, statut, montant), testable seul, et support de `model()` |
| `card-status-stats` | Composant dans la feature, pas dans `shared/` | Il connaît les statuts, `STATUS_CLASSES` et `statusLabel` : c'est du métier. Une carte générique `shared/card-stat-component.ts` ne sera extraite que si une autre feature en a besoin. |
| Encadré « À savoir » | Pas de composant | Texte fixe : `card` Bootstrap dans le template de la page |
| Pastilles et compteurs de statut | Pas de composant | Habillage : classes Bootstrap et `STATUS_CLASSES` |
| Logo | Ni composant ni icône | `public/logo.svg` dans `<img alt="Mini CRM">` |
| Mises en page | `layout-1` et `layout-2` dans `core/layout/` | Décision 18 |

### 18. Composants de layout

- **Décision** : `Layout1Component` et `Layout2Component`, dans `core/layout/`, sans input. Ils ne contiennent qu'une grille Bootstrap et deux slots aux mêmes noms, `[main]` et `[aside]`. Sous 992 px (`lg`), les blocs passent l'un sous l'autre (COM-03).
- **Raison** : la mise en page est écrite à un seul endroit, et passer d'un layout à l'autre ne change qu'une balise dans la page.
- **Piège n° 1** : n'ajoute pas d'input de répartition pour fusionner les deux layouts. Deux intentions différentes donnent deux composants.
- **Piège n° 2** : le contenu projeté est toujours instancié, même si le layout ne l'affiche pas. Un `@if` autour d'un `<ng-content>` ne l'empêche pas d'exister. Pour un contenu conditionnel ou différé, utilise `ng-template` et `ngTemplateOutlet`.
- **À montrer** : `ng-content` pour factoriser l'intérieur d'une page (décision 18), une route parente avec `router-outlet` pour le cadre d'une zone (décision 19).

```ts
// core/layout/layout-2-component.ts
@Component({
  selector: 'app-layout-2',
  template: `
    <div class="row g-4">
      <div class="col-12 col-lg-8"><ng-content select="[main]" /></div>
      <div class="col-12 col-lg-4"><ng-content select="[aside]" /></div>
    </div>
  `,
})
export class Layout2Component {}
```

```html
<!-- page-opportunity-edit-component.html -->
<app-layout-2>
  <app-form-opportunity main [(draft)]="draft" [companies]="store.companies()" [contacts]="store.contacts()" />
  <app-card-opportunity-summary aside [opportunity]="draft()" [companies]="store.companies()" [contacts]="store.contacts()" />
</app-layout-2>
```

### 19. Le cadre de l'application défini par les routes

- **Décision** : `app-component.html` ne contient que `<router-outlet />` et `<app-confirm-dialog />`. La zone connectée est une route parente dont le composant, `ShellComponent`, affiche `<app-header />` puis `<main class="container py-4"><router-outlet /></main>`. `authGuard` est posé une seule fois, sur cette route. Connexion et inscription sont en dehors, sans header.
- **Raison** : la mise en page dépend de la route, pas de la session.
- **Piège** : n'écris pas de `@if (isLoggedIn())` autour du header. Il empêcherait d'avoir une page publique avec header, empilerait les conditions, et ferait disparaître le header avant la navigation à la déconnexion.
- **Pour une nouvelle feature** (Contacts, en TP) : ajoute-la dans les `children` de la route du shell. Elle hérite du header et d'`authGuard`.

## Modèles de code validés

```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'opportunities' },
  {
    path: '',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: 'opportunities', loadChildren: () => import('./features/opportunities/opportunities.routes').then(m => m.OPPORTUNITIES_ROUTES) },
    ],
  },
  { path: '**', redirectTo: 'opportunities' },
];

// features/opportunities/opportunities.routes.ts
export const OPPORTUNITIES_ROUTES: Routes = [{
  path: '',
  providers: [OpportunitiesStore],
  children: [
    { path: '', component: PageOpportunityListComponent },
    { path: 'new', component: PageOpportunityCreateComponent, canDeactivate: [unsavedChangesGuard] },
    { path: ':id/edit', component: PageOpportunityEditComponent, canDeactivate: [unsavedChangesGuard] },
  ],
}];

// core/auth/guest-guard.ts
export const guestGuard: CanActivateFn = () =>
  inject(SessionService).isLoggedIn()
    ? inject(Router).createUrlTree(['/opportunities'])
    : true;
```

```ts
// features/opportunities/opportunities-store.ts
type OpportunitiesState = {
  opportunities: Opportunity[];
  companies: Company[];
  contacts: Contact[];
  isLoading: boolean;
  error: string | null;
};

export const OpportunitiesStore = signalStore(
  withState<OpportunitiesState>({ opportunities: [], companies: [], contacts: [], isLoading: false, error: null }),

  withComputed(({ opportunities, companies, contacts }) => ({
    rows: computed(() => formatRows(opportunities(), companies(), contacts())),
    stats: computed(() => computeStats(opportunities())),
  })),

  withMethods((store, opportunityApi = inject(OpportunityApiService), companyApi = inject(CompanyApiService), contactApi = inject(ContactApiService)) => ({
    load: rxMethod<void>(pipe(
      tap(() => patchState(store, { isLoading: true, error: null })),
      switchMap(() => forkJoin({
        opportunities: opportunityApi.getAll(),
        companies: companyApi.getAll().pipe(catchError(() => of([]))),
        contacts: contactApi.getAll().pipe(catchError(() => of([]))),
      }).pipe(
        tapResponse({
          next: data => patchState(store, { ...data, isLoading: false }),
          error: () => patchState(store, { isLoading: false, error: 'Impossible de charger les opportunités.' }),
        })
      ))
    )),

    remove: rxMethod<number>(pipe(
      concatMap(id => opportunityApi.delete(id).pipe(
        tapResponse({
          next: () => patchState(store, s => ({ opportunities: s.opportunities.filter(o => o.id !== id) })),
          error: () => patchState(store, { error: 'La suppression a échoué.' }),
        })
      ))
    )),

    // add(input) et update(id, input) : méthodes async qui appellent l'API,
    // ajoutent ou remplacent l'élément dans opportunities, et renvoient une Promise
    // que la page attend avant de naviguer.
  })),

  withHooks({ onInit: store => store.load() })
);
```

```ts
// features/opportunities/page-opportunity-edit-component.ts
export class PageOpportunityEditComponent {
  private opportunityApi = inject(OpportunityApiService);
  store = inject(OpportunitiesStore);
  id = input.required<number>({ transform: numberAttribute });

  opportunity = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.opportunityApi.getById(id),
  });
}

// card-opportunity-summary-component.ts
opportunity = input.required<OpportunityInput>();
companyName = computed(() => this.companies().find(c => c.id === this.opportunity().entreprise_id)?.nom ?? '—');
```
