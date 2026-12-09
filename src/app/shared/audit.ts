import { Component, input } from '@angular/core';
import type { Audit } from './models';
@Component({
  selector: 'app-audit',
  template: `<details class="pad-audit">
    <summary>Informations</summary>
    <div>Créé par {{ value().createdBy ?? 'Auteur inconnu' }} · {{ date(value().createdAt) }}</div>
    <div>
      Modifié par {{ value().updatedBy ?? 'Auteur inconnu' }} · {{ date(value().updatedAt) }}
    </div>
  </details>`,
  styles: [
    `
      :host {
        display: block;
        font-size: 12px;
        color: var(--pad-muted);
        font-weight: 400;
      }
      summary {
        cursor: pointer;
        min-height: 24px;
        padding: 4px 0;
      }
      details > div {
        line-height: 1.6;
      }
    `,
  ],
})
export class AuditInfo {
  value = input.required<Audit>();
  date(v?: string | null) {
    return v ? new Date(v).toLocaleString('fr-FR') : 'Date inconnue';
  }
}
