// Mobile menu and dropdowns
document.querySelector('.menu-toggle')?.addEventListener('click', (e) => {
  const nav = document.getElementById('site-nav');
  const open = nav.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.dropdown-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const li = btn.parentElement;
    const open = !li.classList.contains('open');
    document.querySelectorAll('.has-dropdown.open').forEach((x) => x.classList.remove('open'));
    li.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.has-dropdown')) {
    document.querySelectorAll('.has-dropdown.open').forEach((x) => x.classList.remove('open'));
  }
});

// Carousels
document.querySelectorAll('[data-carousel]').forEach((c) => {
  const track = c.querySelector('.carousel-track');
  const step = () => (track.querySelector('.slide')?.offsetWidth || 300) + 24;
  c.querySelector('.prev')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  c.querySelector('.next')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
});

// Videos streamed as HLS (Safari plays these natively; other browsers load hls.js on first play)
document.querySelectorAll('video[data-hls]').forEach((v) => {
  const src = v.dataset.hls;
  if (v.canPlayType('application/vnd.apple.mpegurl')) { v.src = src; return; }
  let ready = false;
  v.addEventListener('play', function start() {
    if (ready) return;
    ready = true;
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
    s.onload = () => { const h = new Hls(); h.loadSource(src); h.attachMedia(v); h.on(Hls.Events.MANIFEST_PARSED, () => v.play()); };
    document.head.appendChild(s);
  });
});

// Respect "reduce motion": show the still image instead of the moving hero video
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.hero-video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
}

// Only one dropdown open at a time: hovering a menu closes any other that was opened by a click
document.querySelectorAll('.has-dropdown').forEach((li) => {
  li.addEventListener('mouseenter', () => {
    document.querySelectorAll('.has-dropdown.open').forEach((x) => { if (x !== li) x.classList.remove('open'); });
  });
});
