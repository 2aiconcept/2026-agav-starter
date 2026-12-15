// bootstrapApplication démarre une application standalone, sans NgModule, avec sa configuration (app.config.ts).
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
// Le composant racine s'appelle désormais AppComponent, dans app-component.ts (convention de nommage du projet).
import { AppComponent } from './app/app-component';

// Démarre l'application avec le composant racine ; une erreur de démarrage s'affiche dans la console.
bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
