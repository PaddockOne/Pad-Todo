import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, afterNextRender } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './core/auth';
import { Preferences } from './core/preferences';
@Component({
  selector: 'app-root',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [RouterOutlet],
  template: `
    @if (auth.user()) {
      <router-outlet />
    } @else {
      <main class="pad-login">
        <img src="/logo.svg" alt="" width="40" height="40" />
        <h1>Bienvenue sur PadTodo</h1>
        <pad-app-switcher current="todo"></pad-app-switcher>
        @if (auth.loading()) {
          <p role="status">Vérification de la connexion…</p>
        } @else {
          @if (auth.sso()) {
            <p>
              Connectez-vous une fois avec GitHub dans PadHub pour accéder aux projets de l’équipe
              et aux applications reliées.
            </p>
          } @else {
            <p>Connectez-vous avec votre compte GitHub pour retrouver les projets de l’équipe.</p>
          }
          @if (auth.error()) {
            <p role="status">{{ auth.error() }}</p>
          }
          <a href="/api/auth/github" (click)="auth.rememberPage()">{{
            auth.sso() ? 'Se connecter avec PadHub' : 'Se connecter avec GitHub'
          }}</a>
        }
      </main>
    }
  `,
})
export class App {
  auth = inject(Auth);
  constructor() {
    inject(Preferences);
    afterNextRender(async () => {
      await this.auth.load();
    });
  }
}
