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

// Local copy of Pad-Suite/assets/navigation/pad-navigation.js.
class PadAppSwitcher extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({mode: 'open'});
    root.innerHTML = `<link rel="stylesheet" href="/pad-switcher.css"><details><summary aria-label="Changer d’application">${layoutGrid}<span>Applications</span>${chevronDown}</summary><nav aria-label="Applications de la Pad Suite"></nav></details>`;
    this.abort = new AbortController();
    const details=root.querySelector('details');
    const close = () => { details.open=false; };
    this.addEventListener('keydown', e => {if(e.key==='Escape' && details.open){e.stopPropagation();close();root.querySelector('summary').focus();}}, {signal:this.abort.signal});
    document.addEventListener('pointerdown', e => {if(!e.composedPath().includes(this)) close();}, {capture:true, signal:this.abort.signal});
    this.addEventListener('focusout', () => {queueMicrotask(()=>{if(!this.matches(':focus-within')) close();});}, {signal:this.abort.signal});
    fetch('/pad-suite-links.json', {cache:'no-cache', signal:this.abort.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(config=>{
      const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
      for(const app of config){
        const url=new URL(local && app.localUrl ? app.localUrl : app.url,location.origin);
        if(!['http:','https:'].includes(url.protocol))continue;
        const a=document.createElement('a');a.href=app.id===this.getAttribute('current')?'/':url.href;
        const img=document.createElement('img');img.src='/suite-logos/pad-'+app.id+'.svg';img.alt='';img.width=24;img.height=24;a.append(img,document.createTextNode(app.name));
        if(app.id===this.getAttribute('current')){a.setAttribute('aria-current','true');const marker=document.createElement('small');marker.textContent='Actuelle';a.append(marker);}
        root.querySelector('nav').append(a);
      }
    }).catch(e=>{if(e.name!=='AbortError')root.querySelector('nav').textContent='Navigation indisponible. Rechargez la page.';});
  }
  disconnectedCallback(){this.abort?.abort();}
}
customElements.define('pad-app-switcher', PadAppSwitcher);
