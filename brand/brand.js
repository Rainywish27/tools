/* ============================================================
   Gruppo dei tool: un solo set di pagine, il gruppo decide
   colori, font, logo e il nome che finisce nei file esportati.

   Da dove arriva il gruppo, in quest'ordine:
   1. il link (?gruppo=piccola-manovra): ogni gruppo ha il suo link;
   2. l'ultimo gruppo scelto su questo dispositivo;
   3. Sweet 'n' Queer.

   Va caricato nel <head>, dopo <title>, così la pagina nasce già
   con i colori giusti. Le pagine leggono il gruppo da window.Gruppo
   e ascoltano l'evento "cambiogruppo" su document.
   ============================================================ */
(function () {
  'use strict';

  // Elenco dei gruppi: per aggiungerne uno, una voce qui e un blocco di colori in brand.css.
  var GRUPPI = [
    {
      id: 'sweet-n-queer',
      nome: 'Sweet ’n’ Queer',      // come appare nei metadati MP3 (artista)
      alias: ['snq'],
      barra: '#002851'               // colore della barra del browser sul telefono
    },
    {
      id: 'piccola-manovra',
      nome: 'Piccola Manovra',
      alias: ['pm'],
      barra: '#1C1C1A',
      favicon: 'piccola-manovra/favicon.svg', // relativo a questa cartella brand/
      font: 'https://fonts.googleapis.com/css2?family=Anton&family=Space+Mono:wght@400;700&display=swap'
    }
  ];
  var PREDEFINITO = GRUPPI[0];
  var CHIAVE = 'tools-gruppo';

  var html = document.documentElement;
  var titoloBase = document.title;
  var attuale = null;

  // "Sweet ’n’ Queer", "sweet-n-queer", "SnQ" diventano tutti la stessa chiave.
  function chiave(t) {
    return String(t || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/['’`]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  function trova(t) {
    var k = chiave(t);
    if (!k) return null;
    for (var i = 0; i < GRUPPI.length; i++) {
      var g = GRUPPI[i];
      if (g.id === k || chiave(g.nome) === k || g.alias.indexOf(k) >= 0) return g;
    }
    return null;
  }
  function pubblico(g) { return g ? { id: g.id, nome: g.nome } : null; }

  function leggiMemoria() { try { return localStorage.getItem(CHIAVE); } catch (e) { return null; } }
  function ricorda(id) { try { localStorage.setItem(CHIAVE, id); } catch (e) { /* memoria non disponibile: vale il link */ } }
  function daLink() { try { return new URLSearchParams(location.search).get('gruppo'); } catch (e) { return null; } }

  function caricaFont(g) {
    if (!g.font || document.querySelector('link[data-font="' + g.id + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = g.font;
    l.setAttribute('data-font', g.id);
    document.head.appendChild(l);
  }

  // Il link della pagina dice sempre il gruppo: ricaricare o condividere il link lo conserva.
  function aggiornaIndirizzo(id) {
    try {
      var u = new URL(location.href);
      if (u.searchParams.get('gruppo') === id) return;
      u.searchParams.set('gruppo', id);
      history.replaceState(history.state, '', u.href);
    } catch (e) { /* file aperto in locale o browser vecchio: pazienza */ }
  }

  // I link verso le altre pagine dei tool portano con sé il gruppo (serve anche dove la memoria è spenta).
  function aggiornaLink(id) {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      if (!h || h.charAt(0) === '#' || /^[a-z][a-z0-9+.-]*:/i.test(h) || h.indexOf('//') === 0) return;
      var parti = h.split('#');
      var base = parti[0].split('?')[0];
      a.setAttribute('href', base + '?gruppo=' + encodeURIComponent(id) + (parti[1] ? '#' + parti[1] : ''));
    });
  }

  function applica(g) {
    attuale = g;
    html.setAttribute('data-brand', g.id);
    document.title = titoloBase + ' · ' + g.nome;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', g.barra);
    caricaFont(g);
    impostaFavicon(g);
  }

  // Favicon del gruppo, se ne ha una; senza, resta quella predefinita del browser.
  var cartellaBrand = (document.currentScript && document.currentScript.src) || location.href;
  function impostaFavicon(g) {
    var l = document.querySelector('link[rel="icon"][data-brand]');
    if (!g.favicon) { if (l) l.remove(); return; }
    if (!l) {
      l = document.createElement('link');
      l.rel = 'icon';
      l.type = 'image/svg+xml';
      l.setAttribute('data-brand', '');
      document.head.appendChild(l);
    }
    l.href = new URL(g.favicon, cartellaBrand).href;
  }

  /* ---------- Cambio di gruppo nella barra ---------- */
  var scelta = null;
  function creaScelta() {
    var barra = document.querySelector('.marchio');
    if (!barra || barra.querySelector('.gruppo')) return;
    var lab = document.createElement('label');
    lab.className = 'gruppo';
    lab.innerHTML =
      '<svg class="gruppo-ic" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M7 6h11.2l-2.6-2.6L17 2l5 5-5 5-1.4-1.4L18.2 8H7V6zm10 12H5.8l2.6 2.6L7 22l-5-5 5-5 1.4 1.4L5.8 16H17v2z"/></svg>' +
      '<span class="gruppo-testo" aria-hidden="true">Cambia gruppo</span>';
    scelta = document.createElement('select');
    scelta.setAttribute('aria-label', 'Cambia gruppo'); // stesso nome del testo visibile, per i comandi vocali
    scelta.title = 'Cambia gruppo';
    GRUPPI.forEach(function (g) {
      var o = document.createElement('option');
      o.value = g.id;
      o.textContent = g.nome;
      scelta.appendChild(o);
    });
    scelta.value = attuale.id;
    scelta.addEventListener('change', function () { imposta(scelta.value, { origine: 'utente' }); });
    lab.appendChild(scelta);
    barra.appendChild(lab);
  }

  /* ---------- Cambio di gruppo (dalla barra o da una pagina) ---------- */
  function imposta(valore, opz) {
    var g = trova(valore);
    if (!g) return false;
    var cambia = g !== attuale;
    applica(g);
    ricorda(g.id);
    aggiornaIndirizzo(g.id);
    if (document.readyState !== 'loading') aggiornaLink(g.id);
    if (scelta) scelta.value = g.id;
    if (cambia) {
      document.dispatchEvent(new CustomEvent('cambiogruppo', {
        detail: { id: g.id, nome: g.nome, origine: (opz && opz.origine) || 'pagina' }
      }));
    }
    return true;
  }

  /* ---------- Avvio ---------- */
  var dalLink = trova(daLink());
  applica(dalLink || trova(leggiMemoria()) || PREDEFINITO);
  if (dalLink) ricorda(dalLink.id);
  aggiornaIndirizzo(attuale.id);

  function pronto() { creaScelta(); aggiornaLink(attuale.id); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pronto);
  else pronto();

  window.Gruppo = {
    attuale: function () { return pubblico(attuale); },
    trova: function (t) { return pubblico(trova(t)); },
    tutti: function () { return GRUPPI.map(pubblico); },
    imposta: imposta
  };
})();
