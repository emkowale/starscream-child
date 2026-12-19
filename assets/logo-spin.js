/* Lightweight, two-sided logo extrusion. No external libraries or model downloads. */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const candidates = [...document.querySelectorAll('img')].filter(img =>
    /\/bear-traxs\.png(?:[?#]|$)/i.test(img.currentSrc || img.src) &&
    !img.closest('header, nav, .btx-site-header') &&
    img.getBoundingClientRect().width > 80
  ).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width);
  const img = candidates[0];
  if (!img) return;
  const hero = img.closest('section, .hero, .btx-hero, [class*="hero"]');
  if (!hero || !hero.parentElement || hero === document.body) return;

  const scene = document.createElement('span');
  scene.className = 'bt-spin-scene';
  const rotor = document.createElement('span');
  rotor.className = 'bt-spin-rotor';
  const src = img.currentSrc || img.src;
  function layer(className, transform) {
    const copy = document.createElement('img');
    copy.src = src;
    copy.alt = '';
    copy.setAttribute('aria-hidden', 'true');
    copy.className = className;
    if (transform) copy.style.transform = transform;
    rotor.appendChild(copy);
  }
  img.parentNode.insertBefore(scene, img);
  scene.appendChild(rotor);
  for (let z = -4; z <= 4; z += 2) {
    layer('bt-spin-edge', 'translateZ(' + z + 'px)');
  }
  img.classList.add('bt-spin-face');
  rotor.appendChild(img);
  layer('bt-spin-back');

  // Pin only when the entire hero fits within the viewport.
  let runway = null;
  if (hero.getBoundingClientRect().height <= innerHeight) {
    runway = document.createElement('div');
    runway.className = 'bt-spin-runway';
    hero.parentNode.insertBefore(runway, hero);
    runway.appendChild(hero);
    hero.classList.add('bt-spin-pinned');
  }
  let start = 0;
  let pending = false;
  let last = -1;
  const anchor = runway || scene;
  function measure() {
    start = anchor.getBoundingClientRect().top + scrollY;
    schedule();
  }
  function render() {
    pending = false;
    const progress = Math.max(0, Math.min(1, (scrollY - start) / 480));
    const angle = Math.round(progress * 3600) / 10;
    if (angle !== last) {
      rotor.style.setProperty('--bt-angle', angle + 'deg');
      last = angle;
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(render);
    }
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure, { passive: true });
  addEventListener('load', measure, { once: true });
  measure();
})();
