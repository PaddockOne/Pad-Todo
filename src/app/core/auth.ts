import { Injectable, inject, signal } from '@angular/core';
import { Api } from './api';
@Injectable({ providedIn: 'root' })
export class Auth {
  private api = inject(Api);
  user = signal<{ id: string; login: string } | null>(null);
  error = signal('');
  async load() {
    try {
      this.user.set(await this.api.get('/auth/me'));
    } catch (e) {
      this.error.set(
        (e as { error?: { error?: { message?: string } } }).error?.error?.message ||
          'Connexion indisponible.',
      );
    }
  }
  async logout() {
    try {
      await this.api.send('POST', '/auth/logout');
      location.assign('/');
    } catch {
      this.error.set('La déconnexion a échoué. Réessayez.');
    }
  }
}
