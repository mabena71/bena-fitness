import { setTop, modal, esc, toast, downloadFile, n0 } from '../ui.js';
import * as db from '../db.js';
import { setMode } from '../app.js';
import { cloudConfigured } from '../config.js';

export default {
  render(el) {
    setTop({ title: '', logo: false });
    el.innerHTML = `
      <div class="welcome">
        <img src="icons/icon-192.png" alt="">
        <h1>BenaFit</h1>
        <p class="muted">Geräte, Gewichte und Wiederholungen im Fitnessstudio festhalten und die Fortschritte sehen.</p>
        <div data-rescue></div>
        <div class="stack">
          <button class="btn primary big block" data-m="demo">▶ Demo ausprobieren</button>
          <p class="muted small">Mit Beispieldaten aus 10 Wochen, damit du alle Diagramme, Rekorde und Abzeichen siehst.</p>
          <button class="btn big block" data-m="local">Eigenes Tagebuch starten</button>
          <p class="muted small">Leer, du legst dein Studio selbst an. Die Daten bleiben nur auf diesem Gerät. Du kannst sie später beim Anmelden ins Konto übernehmen.</p>
          ${cloudConfigured() ? '<a class="btn primary big block" href="#/login">Mit Konto anmelden</a><p class="muted small">Gleiche Daten auf Handy und PC.</p>' : '<button class="btn big block" disabled>Mit Konto anmelden (bald)</button>'}
        </div>
        <p class="muted small" style="margin-top:16px"><a href="datenschutz.html">Datenschutz und Impressum</a></p>
      </div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = async () => {
      if (b.dataset.m === 'local') {
        const name = await modal((m, close) => {
          m.innerHTML = `<h2>Wie heisst du?</h2>
            <label class="field"><span>Vorname</span><input class="input" autofocus placeholder="z. B. Alex" autocomplete="given-name"></label>
            <p class="muted small">Erscheint in der Begrüssung, im Level-Titel und in der Paar-Challenge.</p>
            <div class="actions"><button class="btn" data-x>Überspringen</button><button class="btn primary" data-ok>Weiter</button></div>`;
          const inp = m.querySelector('input');
          m.querySelector('[data-x]').onclick = () => close('');
          m.querySelector('[data-ok]').onclick = () => close(inp.value.trim());
          inp.onkeydown = e => { if (e.key === 'Enter') close(inp.value.trim()); };
        });
        if (name === undefined) return;
        try { if (name) localStorage.setItem('fitness.pendingName', name); } catch { /* egal */ }
      }
      setMode(b.dataset.m);
    });
    rescueCards(el.querySelector('[data-rescue]'));
  },
};

/**
 * Rettung: Liegen von einem früheren Konto noch Daten auf diesem Gerät (Datenbank «fitness-u-…»),
 * lassen sie sich hier ohne Anmeldung als Sicherung herunterladen – z. B. wenn der Server nicht erreichbar ist.
 */
async function rescueCards(box) {
  if (!box || !indexedDB.databases) return;
  let names = [];
  try { names = (await indexedDB.databases()).map(d => d.name).filter(n => n && n.startsWith('fitness-u-')); } catch { return; }
  for (const name of names) {
    try {
      await db.open(name, name.slice('fitness-u-'.length));
      const sets = db.rawAll('sets').filter(s => !s.deleted_at).length;
      const body = db.rawAll('body_metrics').filter(s => !s.deleted_at).length;
      if (!sets && !body) continue;
      const who = db.rawAll('profiles')[0]?.display_name || '';
      const card = document.createElement('div');
      card.className = 'card rescue';
      card.innerHTML = `<b>Gespeicherte Daten${who ? ` von ${esc(who)}` : ''} auf diesem Gerät</b>
        <p class="muted small" style="margin:4px 0 10px">${n0(sets)} Sätze · ${n0(body)} Messungen. Lade sie als Sicherung herunter, damit nichts verloren geht.</p>
        <button class="btn primary block">Sicherung herunterladen</button>`;
      card.querySelector('button').onclick = async e => {
        const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Wird erstellt …';
        try {
          await db.open(name, name.slice('fitness-u-'.length));
          const { createBackup } = await import('../backup.js');
          const stamp = new Date().toISOString().slice(0, 10);
          downloadFile(`benafit-sicherung-${who ? who.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' : ''}${stamp}.json`, await createBackup(), 'application/json');
          toast('Sicherung gespeichert (Ordner «Downloads»)');
        } catch (err) { toast(esc(err.message || String(err)), '', 5000); }
        btn.disabled = false; btn.textContent = 'Nochmals herunterladen';
      };
      box.appendChild(card);
    } catch (err) { console.warn('Rettung', name, err); }
  }
}
