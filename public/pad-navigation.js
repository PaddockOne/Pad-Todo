// Lucide Static 1.89.0 (https://lucide.dev). License: lucide-license.txt.
const icon = (name, size, shapes) =>
  `<svg class="lucide lucide-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes}</svg>`;

const layoutGrid = icon('layout-grid', 20, `
  <rect width="7" height="7" x="3" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="3" rx="1" />
  <rect width="7" height="7" x="14" y="14" rx="1" />
  <rect width="7" height="7" x="3" y="14" rx="1" />
`);
const chevronDown = icon('chevron-down', 16, `
  <path d="m6 9 6 6 6-6" />
`);
const arrowLeft = icon('arrow-left', 20, `
  <path d="m12 19-7-7 7-7" />
  <path d="M19 12H5" />
`);
const snowflake = icon('snowflake', 14, `
  <path d="m10 20-1.25-2.5L6 18" />
  <path d="M10 4 8.75 6.5 6 6" />
  <path d="m14 20 1.25-2.5L18 18" />
  <path d="m14 4 1.25 2.5L18 6" />
  <path d="m17 21-3-6h-4" />
  <path d="m17 3-3 6 1.5 3" />
  <path d="M2 12h6.5L10 9" />
  <path d="m20 10-1.5 2 1.5 2" />
  <path d="M22 12h-6.5L14 15" />
  <path d="m4 10 1.5 2L4 14" />
  <path d="m7 21 3-6-1.5-3" />
  <path d="m7 3 3 6h4" />
`);

// Local seasonal decorations, hidden outside December.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let snowEnabled = true;
try { snowEnabled = localStorage.getItem('pad-christmas-snow') !== 'off'; } catch { /* Optional preference. */ }
function updateSnow() {
  const active = Boolean(document.querySelector('pad-season-banner')) && document.documentElement.hasAttribute('data-pad-christmas') && snowEnabled && !reducedMotion.matches;
  let snow = document.querySelector('.pad-snowfall');
  if (active && !snow && document.body) {
    snow = document.createElement('div');
    snow.className = 'pad-snowfall';
    snow.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 24; i++) {
      const flake = document.createElement('span');
      flake.textContent = i % 3 === 0 ? '❄' : '•';
      snow.append(flake);
    }
    document.body.append(snow);
  } else if (!active) snow?.remove();
  document.querySelectorAll('pad-season-banner button').forEach(button => {
    button.setAttribute('aria-pressed', String(active));
    button.disabled = reducedMotion.matches;
    const label = button.querySelector('span');
    label.textContent = active ? 'Mettre la neige en pause' : 'Activer la neige';
    if (reducedMotion.matches) label.textContent = 'Animations réduites';
  });
}
function updateSeason() {
  document.documentElement.toggleAttribute('data-pad-christmas', new Date().getMonth() === 11);
  updateSnow();
}
reducedMotion.addEventListener('change', updateSnow);
document.addEventListener('visibilitychange', updateSeason);
setInterval(updateSeason, 60 * 60 * 1000);

class PadSeasonBanner extends HTMLElement {
  disconnectedCallback() { queueMicrotask(updateSnow); }
  connectedCallback() {
    if (this.childElementCount) { updateSnow(); return; }
    this.innerHTML = `<div class="pad-season-copy"><span class="pad-season-eyebrow">NOËL DANS LA PAD SUITE</span><p class="pad-season-title">Joyeuses fêtes, l’équipe !</p><p class="pad-season-message">Des idées, du partage et un peu de magie.</p><button type="button" class="pad-snow-toggle">${snowflake}<span></span></button></div>
      <svg class="pad-season-art" viewBox="0 0 280 150" fill="none" aria-hidden="true" focusable="false">
        <circle cx="201" cy="61" r="53" fill="#ffffff" opacity=".06"/>
        <path d="M8 144Q73 116 142 132T280 124V150H8Z" fill="#d5e8dc" opacity=".16"/>
        <path d="M101 132V83M198 128V47" stroke="#d5b875" stroke-width="6"/>
        <path d="M101 30 71 76H84L61 110H141L119 76H131Z" fill="#5a9a7c"/>
        <path d="m101 30-17 26h34Z" fill="#e9f4eb"/>
        <path d="M198 7 162 62H176L146 102H165L142 128H254L231 102H250L220 62H234Z" fill="#28694f"/>
        <path d="m198 7-20 30h40Z" fill="#f4f4e6"/>
        <path d="M172 61q26 16 52 0M159 99q39 20 78 0" stroke="#e9c678" stroke-width="2"/>
        <g fill="#d55f60"><circle cx="182" cy="66" r="4"/><circle cx="217" cy="102" r="4"/><circle cx="172" cy="113" r="4"/></g>
        <g fill="#f4d18c"><circle cx="210" cy="69" r="4"/><circle cx="191" cy="107" r="4"/><path d="m198 0 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/></g>
        <rect x="28" y="111" width="48" height="32" rx="3" fill="#b74751"/><path d="M52 111v32M28 119h48" stroke="#f1cc82" stroke-width="5"/>
        <path d="M51 111c-23-1-15-19-4-10l5 10c22-1 15-19 4-10Z" stroke="#f1cc82" stroke-width="3"/>
        <rect x="113" y="125" width="36" height="23" rx="3" fill="#e6c17c"/><path d="M131 125v23M113 131h36" stroke="#ac4650" stroke-width="4"/>
        <g stroke="#f4d18c" stroke-width="2"><path d="M40 43v14m-7-7h14M139 12v12m-6-6h12M260 58v12m-6-6h12"/></g>
        <g fill="#fff5de"><circle cx="67" cy="23" r="2"/><circle cx="145" cy="69" r="2"/><circle cx="248" cy="21" r="2"/><circle cx="24" cy="81" r="2"/><circle cx="262" cy="110" r="2"/></g>
      </svg>`;
    this.querySelector('button').addEventListener('click', () => {
      snowEnabled = !snowEnabled;
      try { localStorage.setItem('pad-christmas-snow', snowEnabled ? 'on' : 'off'); } catch { /* In-memory fallback. */ }
      updateSnow();
    });
    updateSnow();
  }
}
class PadSeasonGarland extends HTMLElement {
  connectedCallback() {
    if (this.childElementCount) return;
    this.setAttribute('aria-hidden', 'true');
    this.innerHTML = `<svg viewBox="0 0 248 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M-12 0Q20 24 52 0Q84 24 116 0Q148 24 180 0Q212 24 244 0" fill="none" stroke="#2e6d51" stroke-width="12"/>
      <path d="M-12 0Q20 24 52 0Q84 24 116 0Q148 24 180 0Q212 24 244 0" fill="none" stroke="#88a87a" stroke-width="2" stroke-dasharray="2 5"/>
      <g stroke="#ddb974" stroke-width="1.5"><path d="M20 11v9M84 11v9M148 11v9M212 11v9M52 0v9M116 0v9M180 0v9"/></g>
      <g fill="#c94f59"><circle cx="20" cy="21" r="5"/><circle cx="148" cy="21" r="5"/><circle cx="116" cy="10" r="4"/></g>
      <g fill="#f1ce86"><circle cx="84" cy="21" r="5"/><circle cx="212" cy="21" r="5"/><circle cx="52" cy="10" r="4"/><circle cx="180" cy="10" r="4"/></g>
      <g fill="#fff4d6"><circle cx="18" cy="19" r="1.5"/><circle cx="82" cy="19" r="1.5"/><circle cx="146" cy="19" r="1.5"/><circle cx="210" cy="19" r="1.5"/></g>
    </svg>`;
  }
}
customElements.define('pad-season-banner', PadSeasonBanner);
customElements.define('pad-season-garland', PadSeasonGarland);
updateSeason();

// Only floating details menus opt in. Content disclosures (notes, history, etc.) stay open.
function closeOtherMenus(event) {
  const path = event.composedPath();
  for (const menu of document.querySelectorAll('details[data-pad-menu][open]')) {
    if (!path.includes(menu)) menu.open = false;
  }
}
document.addEventListener('pointerdown', closeOtherMenus, true);
document.addEventListener('focusin', closeOtherMenus, true);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const menu = event.target.closest?.('details[data-pad-menu][open]');
  if (!menu) return;
  event.stopPropagation();
  menu.open = false;
  menu.querySelector('summary').focus();
}, true);

// The tutorial never reads field values or executes the highlighted action.
const bookOpen = icon('book-open', 20, `
  <path d="M12 7v14"/>
  <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>
`);
const closeIcon = icon('x', 18, '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');

const guides = {
  hub: {
    name: 'PadHub',
    steps: [
      ['#search', 'Retrouver une application', 'Saisissez quelques lettres du nom, par exemple « Drive ». Une étoile sur la fiche ajoute l’application à vos favoris.'],
      ['.online-filter', 'Voir les outils disponibles', 'Cochez « En ligne uniquement » pour filtrer les résultats. Décochez cette option si une application manque à l’appel.'],
      ['.bernardstagram-modes', 'Explorer les livraisons', 'Publications montre les photos de Bernard. Notes de version donne le détail de chaque mise à jour.'],
      ['#technotes-app', 'Suivre un projet', 'Choisissez une application pour limiter les résultats. Revenez à toutes les applications pour retrouver le fil complet.'],
      ['.bernassistant-launcher', 'Poser une question', 'Ouvrez Bernassistant et demandez « Où sont les jeux ? ». Le menu Espace jeux regroupe les pauses de la suite.'],
    ],
    question: 'Où retrouver les mini-jeux de Bernard ?',
    answers: ['Mes favoris', 'Espace jeux'], correct: 1,
    hint: 'Les favoris ne contiennent que les fiches marquées d’une étoile.',
    success: 'Espace jeux réunit les jeux, même sans étoile.',
  },
  todo: {
    name: 'PadTodo',
    steps: [
      ['.welcome .button', 'Créer le premier projet', 'Donnez un nom à votre liste. Les collègues qui ont accès à cet espace pourront aussi y ajouter des notes.'],
      ['.project-progress', 'Suivre un projet', 'Le compteur compare les tâches terminées au total de la liste. Choisissez un autre projet dans la navigation pour changer de liste.'],
      ['.writing-actions .primary', 'Noter une idée', 'Nouvelle note place le curseur dans la liste. Entrée continue sur une nouvelle ligne. Pour créer une section, tapez #, un espace, le titre puis Entrée.'],
      ['.writing-actions summary', 'Terminer une tâche', 'Utilisez Ctrl + Entrée ou ⌘ + Entrée sur la ligne. Le même raccourci rouvre la tâche. Retrouvez les autres dans Raccourcis clavier.'],
      ['.filter-toggle', 'Faire le tri', 'Dans Filtres, choisissez un statut ou une priorité. Réinitialisez les filtres pour déplacer à nouveau les tâches.'],
    ],
    question: 'Quel raccourci permet de terminer la tâche en cours ?',
    answers: ['Ctrl ou ⌘ + Entrée', 'Entrée seule'], correct: 0,
    hint: 'Entrée seule continue sur une nouvelle ligne.',
    success: 'La même combinaison permet aussi de rouvrir cette tâche.',
  },
  drive: {
    name: 'PadDrive',
    steps: [
      ['.toolbar [aria-label="Importer des fichiers"]', 'Déposer des fichiers', 'Vérifiez le dossier dans le fil d’Ariane, puis utilisez Importer. Les fichiers sont partagés avec l’équipe.'],
      ['#search', 'Filtrer les fichiers', 'Tapez une partie du nom pour filtrer la page affichée. Effacez le filtre avant de passer à un autre dossier.'],
      ['.file-selection-toggle', 'Préparer un ZIP', 'Activez Sélection multiple, puis cochez au moins deux fichiers. Le bouton de téléchargement ZIP apparaît. Au clavier, utilisez aussi Ctrl ou ⌘ avec un clic.'],
      ['.trash-list .trash-row:first-child, .trash-list .empty-state h2', 'Récupérer un fichier', 'Restaurer remet le fichier à son emplacement d’origine. Supprimer l’efface définitivement après confirmation.'],
    ],
    question: 'Comment télécharger plusieurs fichiers en une seule archive ?',
    answers: ['Activer la vue grille', 'Sélectionner au moins deux fichiers'], correct: 1,
    hint: 'La grille change uniquement la présentation des fichiers.',
    success: 'Le bouton ZIP apparaît à partir de deux fichiers sélectionnés.',
  },
  ticket: {
    name: 'PadTicket',
    steps: [
      ['.access-copy > p', 'Accéder aux demandes', 'Connectez-vous avec le compte GitHub autorisé sur le dépôt. Les tickets de l’équipe seront alors visibles dans Tickets.'],
      ['.intro-grid .intro-card', 'Trouver une demande', 'Tickets montre les demandes de l’équipe. Ouvrez une fiche pour consulter son historique et vérifier son responsable.'],
      ['.stats-grid .stat-card', 'Ouvrir une liste filtrée', 'Sélectionnez un compteur du tableau de bord pour retrouver les demandes correspondantes.'],
      ['.tabs', 'Choisir un statut', 'Utilisez les filtres pour repérer les demandes disponibles ou suivre celles en cours.'],
      ['.search-field', 'Affiner la recherche', 'Utilisez la recherche sur la liste, puis ouvrez le ticket pour consulter les échanges.'],
      ['.detail-heading', 'Vérifier la demande', 'Consultez le titre, le statut et l’auteur de la demande avant de répondre.'],
      ['.details-list', 'Identifier le responsable', 'Consultez les informations de la fiche. Vérifiez qui traite déjà le ticket avant de le prendre en charge.'],
      ['.pad-breadcrumb', 'Retrouver votre file', 'Le fil d’Ariane indique votre position. Dans la navigation, ouvrez Mes tickets pour voir les demandes qui vous sont attribuées.'],
    ],
    question: 'Quelle rubrique affiche votre file personnelle ?',
    answers: ['Mes tickets', 'Suggestions'], correct: 0,
    hint: 'Suggestions regroupe les propositions d’évolution.',
    success: 'Mes tickets rassemble les demandes qui vous sont attribuées.',
  },
  bernard: {
    name: 'PadBernard',
    steps: [
      ['.character-picker', 'Choisis ton jumeau', 'Bernard a les yeux cyan. Maurice porte une couronne grise et ses yeux sont rouges. Tu peux changer de personnage ici.'],
      ['.turntable-controls', 'Vérifie le profil', 'Tourne la tête avec les flèches ou fais-la glisser pour inspecter les accessoires sous tous les angles.'],
      ['#search', 'Essaie une coiffe', 'Tape « couronne » pour parcourir les pièces correspondantes. Efface la recherche pour retrouver les catégories et choisir un décor.'],
      ['.export-menu summary', 'Emporte ton portrait', 'Dans Télécharger, choisis PNG pour une image ou SVG pour un portrait vectoriel. Le modèle 3D est disponible en GLB quand la 3D est active.'],
    ],
    question: 'Quel format choisir pour garder la tête en 3D et ses accessoires ?',
    answers: ['PNG', 'GLB'], correct: 1,
    hint: 'Le PNG conserve une image fixe du portrait.',
    success: 'Le GLB emporte la tête et ses accessoires en 3D.',
  },
  secret: {
    name: 'PadSecret',
    steps: [
      ['#hide', 'Protéger la saisie', 'Masquer cache le texte à l’écran. Vous pouvez aussi joindre des fichiers, avec ou sans message.'],
      ['.durations', 'Choisir une durée', 'Le délai commence une fois le lien créé. À expiration, la note devient inaccessible même si elle n’a pas été lue.'],
      ['.audience', 'Limiter la lecture', 'Toute personne avec le lien pourra révéler la note. Si PadHub est activé, vous pouvez la réserver à un compte GitHub.'],
      ['#submit', 'Transmettre le lien', 'Créer le lien chiffre la note dans votre navigateur. Partagez le lien complet en privé. Seul « Révéler la note » déclenche la lecture unique.'],
      ['#copy-link', 'Envoyer le lien complet', 'Copiez le lien et transmettez-le en privé. La partie qui suit le signe # sert à déchiffrer la note.'],
      ['#signin', 'Vérifier le compte', 'Une note réservée nécessite une connexion avec le bon compte via PadHub. La connexion seule ne révèle pas le contenu.'],
      ['#reveal', 'Préparer la lecture', '« Révéler la note » consomme le lien. Gardez cet onglet ouvert pour télécharger les fichiers. Le tutoriel laisse la note intacte.'],
      ['#forget', 'Terminer la lecture', 'Téléchargez les fichiers avant de quitter cet onglet. Effacer de l’écran met fin à l’accès.'],
      ['#again', 'Repartir de zéro', 'Nouvelle note ouvre un formulaire vide. Demandez un nouveau lien à l’auteur si la note a déjà été consommée ou a expiré.'],
    ],
    question: 'Quel geste consomme le lien à lecture unique ? Cet exercice ne révèle aucune note.',
    answers: ['Révéler la note', 'Ouvrir la page'], correct: 0,
    hint: 'La page seule ne déclenche aucune lecture.',
    success: 'Seule la révélation explicite consomme le lien. Cet exercice ne lit aucune note.',
  },
};

function visibleTarget(selector) {
  return [...document.querySelectorAll(selector)].find(element =>
    element.getClientRects().length && getComputedStyle(element).visibility === 'visible');
}

function openTutorial(switcher, trigger, guide, app) {
  // Close the mobile drawer through the application's own control and focus it on return.
  const scrim = visibleTarget('#nav-scrim, .mobile-nav-scrim, .drive-nav-scrim, .sidebar-backdrop');
  const opener = scrim && document.querySelector('[aria-controls="' + switcher.closest('aside')?.id + '"][aria-expanded]');
  scrim?.click();

  const login = switcher.closest('.pad-login');
  const steps = login ? [
    ['.pad-login a', 'Retrouver votre espace', 'Connectez-vous avec le compte GitHub de votre équipe pour accéder à ' + guide.name + '. Une fois connecté, relancez le tutoriel dans la navigation.'],
    ['.pad-login pad-app-switcher', 'Explorer la suite', 'Applications donne accès aux autres outils avant même la connexion. Le livre rouvre ce tutoriel à tout moment.'],
  ] : guide.steps.filter(([selector]) => visibleTarget(selector));
  const quiz = login ? {
    question: 'Comment accéder à votre espace partagé ?',
    answers: ['Ouvrir Applications', 'Se connecter'], correct: 1,
    hint: 'Applications donne accès aux autres outils de la suite.',
    success: 'Après connexion, relancez le tutoriel pour découvrir les commandes de ' + guide.name + '.',
  } : guide;

  // A separate shadow root remains accessible even if the drawer becomes inert.
  const portal = document.createElement('div');
  portal.className = 'pad-tutorial';
  const root = portal.attachShadow({mode:'open'});
  root.innerHTML = `<link rel="stylesheet" href="/pad-switcher.css">
    <dialog aria-label="Tutoriel">
      <div class="spot" aria-hidden="true"></div>
      <section>
        <header><img alt="" width="32" height="32"><strong></strong><button class="close" type="button" aria-label="Fermer le tutoriel">${closeIcon}</button></header>
        <progress></progress>
        <h2 tabindex="-1" aria-describedby="instruction"></h2>
        <p id="instruction"></p>
        <div class="answers"></div>
        <p class="feedback" role="status"></p>
        <footer><button class="previous" type="button">Précédent</button><button class="next" type="button">Suivant</button></footer>
      </section>
    </dialog>`;
  const get = selector => root.querySelector(selector);
  const dialog = get('dialog');
  const card = get('section');
  const spot = get('.spot');
  const heading = get('h2');
  const previous = get('.previous');
  const next = get('.next');
  const feedback = get('.feedback');
  const progress = get('progress');
  const scrollOrigins = new Map();
  const controller = new AbortController();
  const { signal } = controller;
  let index = 0;
  let target;
  get('img').src = '/suite-logos/pad-' + app + '.svg';
  progress.setAttribute('aria-label', 'Étapes du tutoriel');
  progress.max = steps.length + 1;

  function position() {
    const bounds = target?.getBoundingClientRect();
    const {clientWidth: width, clientHeight: height} = dialog;
    const {offsetWidth: w, offsetHeight: h} = card;
    let x = (width - w) / 2;
    let y = (height - h) / 2;
    spot.hidden = !bounds?.width || bounds.bottom < 0 || bounds.top > height;
    if (!spot.hidden) {
      const {top, left, bottom, right} = bounds;
      spot.style.left = left - 5 + 'px';
      spot.style.top = top - 5 + 'px';
      spot.style.width = bounds.width + 10 + 'px';
      spot.style.height = bounds.height + 10 + 'px';
      x = Math.max(12, Math.min(width - w - 12, (left + right - w) / 2));
      if (bottom + h + 34 <= height) y = bottom + 22;
      else if (top >= h + 34) y = top - h - 22;
      else if (right + w + 34 <= width) x = right + 22;
      else if (left >= w + 34) x = left - w - 22;
      else y = top < height / 2 ? height - h - 12 : 12;
    }
    card.style.left = Math.round(x) + 'px';
    card.style.top = Math.round(y) + 'px';
  }

  function show() {
    const step = steps[index];
    progress.value = index + 1;
    get('strong').textContent = guide.name + ' · ' + (index + 1) + ' / ' + progress.max;
    heading.textContent = step ? step[1] : app === 'bernard' ? 'À toi de jouer' : 'À vous de jouer';
    get('#instruction').textContent = step ? step[2] : quiz.question;
    feedback.textContent = '';
    get('.answers').replaceChildren();
    previous.disabled = index === 0;
    next.disabled = !step;
    next.textContent = step ? 'Suivant' : 'Terminer';
    target = step && visibleTarget(step[0]);
    if (target) {
      for (let node = target.parentElement; node; node = node.parentElement) {
        if (!scrollOrigins.has(node) && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth)) {
          scrollOrigins.set(node, [node.scrollLeft, node.scrollTop]);
        }
      }
      target.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
    } else if (!step) {
      quiz.answers.forEach((text, choice) => {
        const answer = document.createElement('button');
        answer.type = 'button';
        answer.textContent = text;
        answer.onclick = () => {
          const success = choice === quiz.correct;
          feedback.textContent = success ? 'Bravo ! ' + quiz.success : quiz.hint + (app === 'bernard' ? ' Réessaie.' : ' Réessayez.');
          next.disabled = !success;
          for (const button of get('.answers').children) button.setAttribute('aria-pressed', String(button === answer));
          position();
        };
        get('.answers').append(answer);
      });
    }
    card.scrollTop = 0;
    position();
    heading.focus({preventScroll:true});
  }
  const resize = new ResizeObserver(position);
  resize.observe(card);
  resize.observe(dialog);
  window.addEventListener('scroll', position, {capture:true, passive:true, signal});
  dialog.addEventListener('keydown', event => {
    event.stopPropagation(); // Keep the application's keyboard shortcuts inactive.
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
    if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.repeat) {
      if (event.key === 'ArrowLeft') previous.click();
      if (event.key === 'ArrowRight' && index < steps.length) next.click();
    }
  });
  let outside = false;
  dialog.onpointerdown = event => { outside = event.target === dialog && event.button === 0; };
  dialog.onclick = event => { if (outside && event.target === dialog) dialog.close(); };
  previous.onclick = () => { index--; show(); };
  next.onclick = () => { if (index === steps.length) dialog.close(); else { index++; show(); } };
  get('.close').onclick = () => dialog.close();
  dialog.onclose = () => {
    controller.abort();
    resize.disconnect();
    portal.remove();
    for (const [node, [left, top]] of scrollOrigins) {
      if (node.isConnected) node.scrollTo({left, top, behavior:'instant'});
    }
    const returnTo = opener?.getClientRects().length ? opener : trigger;
    returnTo.focus({preventScroll:true});
  };
  switcher.abort.signal.addEventListener('abort', () => dialog.close(), {signal});
  document.body.append(portal);
  dialog.showModal();
  show();
}

// Local copy of Pad-Suite/assets/navigation/pad-navigation.js.
class PadAppSwitcher extends HTMLElement {
  set catalogue(apps) {
    this.apps = apps;
    if (this.config) this.renderLinks();
  }

  renderLinks() {
    const root = this.shadowRoot;
    const current = this.getAttribute('current');
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const links = this.config.map(app => ({
      ...app, href: local && app.localUrl ? app.localUrl : app.url,
      logo: '/suite-logos/pad-' + app.id + '.svg'
    }));
    // PadHub supplies its own catalogue. Other applications only need local files.
    for (const app of this.apps || []) {
      if (!app.url) continue;
      const link = links.find(item => 'pad-' + item.id === app.id || item.name.toLowerCase() === app.name.toLowerCase());
      if (!link) {
        links.push({name: app.name, href: app.url, logo: '/logos/' + app.icon + '.svg'});
      } else if (link.id !== current && ![link.url, link.localUrl].includes(app.url.replace(/\/$/, ''))) {
        link.href = app.url;
      }
    }
    const nav = root.querySelector('nav');
    nav.replaceChildren();
    for (const app of links) {
      const url = new URL(app.href, location.origin);
      if (!['http:', 'https:'].includes(url.protocol)) continue;
      const a = document.createElement('a');
      a.href = app.id === current ? '/' : url.href;
      const img = document.createElement('img');
      img.src = app.logo;
      img.alt = '';
      img.width = img.height = 24;
      a.append(img, document.createTextNode(app.name));
      if (app.id === current) {
        a.setAttribute('aria-current', 'true');
        const marker = document.createElement('small');
        marker.textContent = 'Actuelle';
        a.append(marker);
      }
      nav.append(a);
      if (app.id === 'hub' && current !== 'hub') {
        const back = root.querySelector('.hub');
        back.href = url.href;
        back.hidden = false;
      }
    }
  }

  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({mode: 'open'});
    root.innerHTML = `<link rel="stylesheet" href="/pad-switcher.css"><div class="tools">
      <a class="hub" hidden title="Retour à PadHub" aria-label="Retour à PadHub">${arrowLeft}<span>Retour à PadHub</span></a>
      <details><summary aria-label="Changer d’application">${layoutGrid}<span>Applications</span>${chevronDown}</summary><nav aria-label="Applications de la Pad Suite"></nav></details>
      <button type="button" class="tutorial" title="Tutoriel" aria-label="Tutoriel" aria-haspopup="dialog">${bookOpen}</button></div>`;
    this.abort = new AbortController();
    const details=root.querySelector('details');
    const nav = root.querySelector('nav');
    const fitMenu = () => {
      if (details.open) nav.style.setProperty('--menu-top', Math.ceil(nav.getBoundingClientRect().top) + 'px');
    };
    details.addEventListener('toggle', fitMenu);
    window.addEventListener('resize', fitMenu, {signal:this.abort.signal});
    const close = () => { details.open=false; };
    const trigger = root.querySelector('.tutorial');
    const app = this.getAttribute('current');
    if (app === 'hub') root.querySelector('.hub').remove();
    trigger.hidden = !Object.hasOwn(guides, app);
    trigger.onclick = () => {
      close();
      openTutorial(this, trigger, guides[app], app);
    };
    this.addEventListener('keydown', event => {
      // The document sees the host, not its native buttons, when handling shortcuts.
      if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
      if (event.key === 'Escape' && details.open) {
        event.stopPropagation();
        close();
        root.querySelector('summary').focus();
      }
    }, {signal:this.abort.signal});
    document.addEventListener('pointerdown', e => {if(!e.composedPath().includes(this)) close();}, {capture:true, signal:this.abort.signal});
    this.addEventListener('focusout', () => {queueMicrotask(()=>{if(!this.matches(':focus-within')) close();});}, {signal:this.abort.signal});
    fetch('/pad-suite-links.json', {cache:'no-cache', signal:this.abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(config=>{
      this.config = config;
      this.renderLinks();
    }).catch(e=>{if(e.name!=='AbortError')root.querySelector('nav').textContent='Navigation indisponible. Rechargez la page.';});
  }
  disconnectedCallback(){this.abort?.abort();}
}
customElements.define('pad-app-switcher', PadAppSwitcher);
