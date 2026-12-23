// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const menu   = document.getElementById('nav-menu');
if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// ── Lightbox de la galeria de fotos ──────────────────────────
// La galeria és un grapat d enllaços a la imatge gran. Aquí s obren
// en una finestra amb fletxes (botons i teclat) i es tanquen amb Esc.
(function () {
  const galeries = document.querySelectorAll('.recepta-galeria');
  if (!galeries.length || typeof HTMLDialogElement === 'undefined') return;

  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Galeria de fotos');
  dlg.innerHTML =
    '<button type="button" class="lightbox-btn lightbox-close" aria-label="Tancar">&times;</button>' +
    '<button type="button" class="lightbox-btn lightbox-prev" aria-label="Foto anterior">&lsaquo;</button>' +
    '<img class="lightbox-img" alt="">' +
    '<button type="button" class="lightbox-btn lightbox-next" aria-label="Foto següent">&rsaquo;</button>' +
    '<p class="lightbox-count"></p>';
  document.body.appendChild(dlg);

  const img   = dlg.querySelector('.lightbox-img');
  const count = dlg.querySelector('.lightbox-count');
  let items = [];
  let i = 0;

  function show(n) {
    if (!items.length) return;
    i = (n + items.length) % items.length;
    img.src = items[i].href;
    img.alt = items[i].alt;
    count.textContent = (i + 1) + ' / ' + items.length;
    // Vés precarregant les dues veïnes perquè el pas sigui instantani.
    [i + 1, i - 1].forEach(k => {
      const pre = new Image();
      pre.src = items[(k + items.length) % items.length].href;
    });
  }

  galeries.forEach(galeria => {
    const anchors = Array.prototype.slice.call(galeria.querySelectorAll('a'));
    const list = anchors.map(a => {
      const thumb = a.querySelector('img');
      return { href: a.getAttribute('href'), alt: (thumb && thumb.alt) || '' };
    });
    anchors.forEach((a, n) => {
      a.addEventListener('click', e => {
        // Ctrl/Cmd/clic central: que ho gestioni el navegador (obrir en pestanya).
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        items = list;
        show(n);
        dlg.showModal();
      });
    });
  });

  dlg.querySelector('.lightbox-close').addEventListener('click', () => dlg.close());
  dlg.querySelector('.lightbox-prev').addEventListener('click', () => show(i - 1));
  dlg.querySelector('.lightbox-next').addEventListener('click', () => show(i + 1));

  // Clic a la zona fosca (fora de la imatge) = tancar.
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // Teclat: el <dialog> ja tanca amb Esc pel seu compte.
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); show(0); }
    else if (e.key === 'End') { e.preventDefault(); show(items.length - 1); }
  });

  // Lliscar el dit al mòbil.
  let x0 = null;
  dlg.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
