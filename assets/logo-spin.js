/* Scroll-controlled, two-sided logo with a shallow CSS extrusion. */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const art = document.querySelector('.bear-home .bear-hero .bear-hero-art');
  const face = art && art.querySelector(':scope > img');
  const hero = art && art.closest('.bear-hero');
  if (!face || !hero || !hero.parentNode) return;

  const scene = document.createElement('span');
  scene.className = 'bt-spin-scene';
  const rotor = document.createElement('span');
  rotor.className = 'bt-spin-rotor';
  scene.appendChild(rotor);
  face.before(scene);

  function copy(className, transform) {
    const img = document.createElement('img');
    img.src = face.currentSrc || face.src;
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.className = className;
    img.style.transform = transform;
    rotor.appendChild(img);
  }
  for (let z = -6; z <= 6; z += 2) {
    copy('bt-spin-edge', 'translateZ(' + z + 'px)');
  }
  face.classList.add('bt-spin-face');
  rotor.appendChild(face);
  copy('bt-spin-back', 'rotateY(180deg) translateZ(8px)');

  const runway = document.createElement('div');
  runway.className = 'bt-spin-runway';
  const spacer = document.createElement('div');
  spacer.className = 'bt-spin-spacer';
  spacer.setAttribute('aria-hidden', 'true');
  hero.before(runway);
  runway.append(hero, spacer);

  let start = 0, distance = 480, pending = false, last = -1;
  function render() {
    pending = false;
    const progress = Math.max(0, Math.min(1, (scrollY - start) / distance));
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
  function measure() {
    runway.classList.toggle('bt-spin-pinned', hero.offsetHeight <= innerHeight);
    start = runway.getBoundingClientRect().top + scrollY;
    schedule();
  }
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', measure, {passive: true});
  addEventListener('load', measure, {once: true});
  measure();
})();
