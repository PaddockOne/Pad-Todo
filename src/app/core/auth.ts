import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Api } from './api';

const returnKey = 'padtodo.sso.return';
type User = { id: string; login: string };

@Injectable({ providedIn: 'root' })
export class Auth {
  private api = inject(Api);
  private http = inject(HttpClient);
  private router = inject(Router);
  user = signal<User | null>(null);
  sso = signal(false);
  error = signal('');
  loading = signal(true);

  rememberPage() {
    if (!this.sso()) return;
    try {
      sessionStorage.setItem(returnKey, location.href);
    } catch {
      // La connexion reste possible sans conserver la liste et ses filtres.
    }
  }

  private async restorePage() {
    let path = '/';
    try {
      const url = new URL(sessionStorage.getItem(returnKey) || '/', location.origin);
      sessionStorage.removeItem(returnKey);
      if (url.origin === location.origin && /^\/(?:lists\/[a-zA-Z0-9-]+)?$/.test(url.pathname))
        path = url.pathname + url.search + url.hash;
    } catch {
      // Le stockage de l’onglet peut être désactivé.
    }
    await this.router.navigateByUrl(path, { replaceUrl: true });
  }

  async load() {
    const result = new URLSearchParams(location.search).get('auth');
    try {
      const response = await firstValueFrom(
        this.http.get<{ data: User }>('/api/auth/me', { observe: 'response' }),
      );
      this.sso.set(response.headers.get('x-pad-sso') === '1');
      if (this.sso() && result) await this.restorePage();
      this.user.set(response.body?.data ?? null);
    } catch (e) {
      this.sso.set(e instanceof HttpErrorResponse && e.headers.get('x-pad-sso') === '1');
      const status = e instanceof HttpErrorResponse ? e.status : 0;
      // Un seul essai silencieux, même si le navigateur bloque les cookies.
      if (this.sso() && status === 401 && !result) {
        this.rememberPage();
        location.replace('/api/auth/github?prompt=none');
        return;
      }
      if (this.sso() && result) await this.restorePage();
      if (this.sso() && (result === 'unavailable' || status >= 500))
        this.error.set('PadHub est indisponible. Réessayez dans un instant.');
      else if (result === 'signed_out') this.error.set('Vous êtes déconnecté de la Pad Suite.');
      else if (result && result !== 'login_required')
        this.error.set(
          'Connexion refusée ou expirée. Vérifiez votre accès au dépôt PaddockOne/Paddock-one puis réessayez.',
        );
      else if (status !== 401)
        this.error.set(
          (e instanceof HttpErrorResponse && e.error?.error?.message) || 'Connexion indisponible.',
        );
    }
    this.loading.set(false);
  }

  async logout() {
    if (this.sso() && !confirm('Fermer la session PadHub dans toutes les applications reliées ?'))
      return;
    try {
      await this.api.send('POST', '/auth/logout');
      location.replace(this.sso() ? '/?auth=signed_out' : '/');
    } catch {
      this.error.set(
        this.sso()
          ? 'Déconnexion non confirmée. Réessayez ou déconnectez-vous dans PadHub.'
          : 'La déconnexion a échoué. Réessayez.',
      );
    }
  }
}
