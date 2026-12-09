import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal, afterNextRender } from '@angular/core';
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
        <p>Connectez-vous avec votre compte GitHub pour retrouver les projets de l’équipe.</p>
        @if (loading()) {
          <p role="status">Vérification de la connexion…</p>
        } @else {
          @if (denied) {
            <p role="alert">
              Connexion refusée ou expirée. Vérifiez votre accès au dépôt PaddockOne/Paddock-one
              puis réessayez.
            </p>
          }
          @if (auth.error()) {
            <p role="status">{{ auth.error() }}</p>
          }
          <a href="/api/auth/github">Se connecter avec GitHub</a>
        }
      </main>
    }
  `,
})
export class App {
  auth = inject(Auth);
  loading = signal(true);
  denied = false;
  constructor() {
    inject(Preferences);
    afterNextRender(async () => {
      this.denied = new URLSearchParams(location.search).has('auth');
      await this.auth.load();
      this.loading.set(false);
    });
  }
}
