/* ============================================================
   PORTFOLIO INTERACTIVE & SCROLL ANIMATIONS (MOBILE & DESKTOP)
   ============================================================ */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth <= 1024 || !matchMedia('(pointer: fine)').matches;

// ---------- 1. SPIDER CURSOR (KHUSUS DESKTOP) ----------
const canvas = $('#spider-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const mouse = { x: width / 2, y: height / 2 };
  const pos = { x: width / 2, y: height / 2 };

  window.addEventListener('pointermove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  class Spider {
    constructor(legCount = 7, radius = 65) {
      this.radius = radius;
      this.legs = Array.from({ length: legCount }, (_, i) => {
        const angle = (i / legCount) * Math.PI * 2;
        return {
          angle,
          x: pos.x + Math.cos(angle) * radius,
          y: pos.y + Math.sin(angle) * radius,
          targetX: pos.x + Math.cos(angle) * radius,
          targetY: pos.y + Math.sin(angle) * radius,
          stepProgress: 1
        };
      });
    }

    update(tx, ty) {
      pos.x += (tx - pos.x) * 0.12;
      pos.y += (ty - pos.y) * 0.12;

      this.legs.forEach(leg => {
        const ix = pos.x + Math.cos(leg.angle) * this.radius;
        const iy = pos.y + Math.sin(leg.angle) * this.radius;
        if (Math.hypot(leg.x - ix, leg.y - iy) > this.radius * 1.3 && leg.stepProgress >= 1) {
          leg.targetX = ix + (Math.random() - 0.5) * 20;
          leg.targetY = iy + (Math.random() - 0.5) * 20;
          leg.stepProgress = 0;
        }
        if (leg.stepProgress < 1) {
          leg.stepProgress += 0.12;
          leg.x += (leg.targetX - leg.x) * 0.35;
          leg.y += (leg.targetY - leg.y) * 0.35;
        }
      });
    }

    draw() {
      ctx.save();
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#00f2fe';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
      ctx.fill();

      this.legs.forEach(leg => {
        const dist = Math.hypot(leg.x - pos.x, leg.y - pos.y);
        const mx = (pos.x + leg.x) / 2 + Math.cos(leg.angle + Math.PI / 2) * (dist * 0.4);
        const my = (pos.y + leg.y) / 2 + Math.sin(leg.angle + Math.PI / 2) * (dist * 0.4);
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(mx, my);
        ctx.lineTo(leg.x, leg.y);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  const spiderBot = new Spider(7, 65);
  (function loop() {
    ctx.clearRect(0, 0, width, height);
    if (!calm && !isMobile()) {
      spiderBot.update(mouse.x, mouse.y);
      spiderBot.draw();
    }
    requestAnimationFrame(loop);
  })();
}

// ---------- 2. KUTIPAN MENYALA CYAN (MOBILE & DESKTOP) & PROGRESS BAR ----------
const q = $('.q');

if (q && 'IntersectionObserver' in window) {
  const quoteIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        q.classList.add('lit');
      }
    });
  }, { threshold: 0.15 });
  quoteIO.observe(q);
}

function onScroll() {
  const h = document.documentElement;
  const maxScroll = Math.max(1, h.scrollHeight - window.innerHeight);
  const progressBar = $('#bar');
  if (progressBar) {
    progressBar.style.transform = `scaleX(${window.scrollY / maxScroll})`;
  }
  if (q) {
    const r = q.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.95 && r.bottom > 0) {
      q.classList.add('lit');
    }
  }
}

addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- 3. 3D TILT FOTO HERO (DESKTOP) ----------
if (!calm && !isMobile()) {
  const box = $('.hero-photo-col');
  const target = $('.arch-frame');
  if (box && target) {
    box.addEventListener('pointermove', e => {
      const b = box.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      target.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    }, { passive: true });
    box.addEventListener('pointerleave', () => {
      target.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
    }, { passive: true });
  }
}

// ---------- 4. PEMBATAS SECTION INTERAKTIF (.dv) ----------
$$('main section').slice(0, -1).forEach(s => {
  const d = document.createElement('div');
  d.className = 'dv';
  d.innerHTML = Array.from({ length: 17 }, (_, i) => i === 8
    ? `<b class="c" style="--i:0"><button type="button" aria-label="Ke bagian berikutnya"><i></i></button></b>`
    : `<b aria-hidden="true" style="--i:${Math.abs(i - 8)}"><i></i></b>`).join('');
  d.querySelector('button')?.addEventListener('click', () => {
    d.nextElementSibling?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });
  s.after(d);
});

const dvIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('in');
    dvIO.unobserve(e.target);
  }
}), { threshold: 0.25 });
$$('.dv').forEach(d => dvIO.observe(d));

// ---------- 5. SCROLL REVEAL ----------
if (!calm) {
  const els = $$('.job, .skill-card, .edu-dark, .blk, .hb, .v, .ln, .qbox, .cert-card');
  els.forEach((el, idx) => {
    el.classList.add('reveal');
    el.style.setProperty('--delay', `${(idx % 3) * 0.08}s`);
  });
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealIO.unobserve(e.target);
    }
  }), { threshold: 0.1 });
  els.forEach(el => revealIO.observe(el));
}

// ---------- Carousel Animation V20 (Particle Dissolve) ----------
(() => {
  const carousel = $('#v20-carousel');
  const stage = $('#v20-stage');
  const track = $('#v20-track');
  const cards = $$('.v20-card');
  const dots = $$('.v20-dot');
  const prevBtn = $('#v20-prev');
  const nextBtn = $('#v20-next');
  const morphDisp = $('#v20-morph-disp');
  const pCanvas = $('#v20-particles');

  if (!carousel || !cards.length) return;

  let activeIdx = 0;
  let autoTimer = null;
  let morphFrame = null;
  const total = cards.length;

  // 1. Animasi Transisi Butiran Pasir / Stipple Dissolve saat Kartu Berubah
  function triggerDissolveMorph(incomingCard) {
    if (calm || !morphDisp) return;

    cancelAnimationFrame(morphFrame);
    cards.forEach(c => c.classList.remove('is-morphing'));
    if (incomingCard) incomingCard.classList.add('is-morphing');

    const start = performance.now();
    const duration = 620;

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const scaleVal = ((1 - ease) * 34).toFixed(1);
      morphDisp.setAttribute('scale', scaleVal);

      if (t < 1) {
        morphFrame = requestAnimationFrame(step);
      } else {
        morphDisp.setAttribute('scale', '0');
        if (incomingCard) incomingCard.classList.remove('is-morphing');
      }
    }

    morphFrame = requestAnimationFrame(step);
  }

  // 2. Kanvas Partikel Halus di Sekitar Kartu
  let burstParticles = [];
  if (pCanvas && !calm) {
    const ctx = pCanvas.getContext('2d');
    let cw = 0, ch = 0, isVisible = false;
    const ambient = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.0008,
      vy: (Math.random() - 0.5) * 0.0008,
      a: 0.25 + Math.random() * 0.55
    }));

    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      cw = pCanvas.width = rect.width;
      ch = pCanvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const visIO = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 });
    visIO.observe(carousel);

    (function renderParticles() {
      if (isVisible && cw > 0 && ch > 0) {
        ctx.clearRect(0, 0, cw, ch);

        ambient.forEach(p => {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          ctx.fillStyle = `rgba(0, 242, 254, ${p.a})`;
          ctx.fillRect(p.x * cw, p.y * ch, p.r, p.r);
        });

        burstParticles = burstParticles.filter(b => b.life > 0);
        burstParticles.forEach(b => {
          b.x += b.vx;
          b.y += b.vy;
          b.life -= 0.025;
          ctx.fillStyle = `rgba(${b.rgb}, ${Math.max(0, b.life)})`;
          ctx.fillRect(b.x, b.y, b.size, b.size);
        });
      }
      requestAnimationFrame(renderParticles);
    })();
  }

  function spawnDissolveBurst() {
    if (!pCanvas || calm) return;
    const cw = pCanvas.width;
    const ch = pCanvas.height;
    const colors = ['0, 242, 254', '226, 232, 240', '56, 239, 125', '168, 85, 247'];
    for (let i = 0; i < 65; i++) {
      const fromLeft = i % 2 === 0;
      burstParticles.push({
        x: cw * (fromLeft ? 0.24 : 0.76) + (Math.random() - 0.5) * 90,
        y: ch * (0.2 + Math.random() * 0.6),
        vx: (fromLeft ? -1 : 1) * (0.8 + Math.random() * 2.4),
        vy: (Math.random() - 0.5) * 1.6,
        size: 1.5 + Math.random() * 2.2,
        life: 0.7 + Math.random() * 0.3,
        rgb: colors[i % colors.length]
      });
    }
  }

  // 3. Sinkronisasi Tinggi & Posisi Slide
  function syncStageHeight() {
    const activeCard = cards[activeIdx];
    if (!activeCard || !track) return;
    const h = activeCard.offsetHeight;
    if (h > 0) {
      track.style.height = `${h}px`;
      if (stage) stage.style.minHeight = `${h + 36}px`;
    }
  }

  function setSlide(newIndex) {
    const prevIdx = activeIdx;
    activeIdx = (newIndex + total) % total;
    const nextCard = cards[activeIdx];

    const leftIdx = (activeIdx - 1 + total) % total;
    const rightIdx = (activeIdx + 1) % total;

    cards.forEach((card, idx) => {
      card.classList.remove('is-active', 'is-prev', 'is-next');
      if (idx === activeIdx) card.classList.add('is-active');
      else if (idx === leftIdx) card.classList.add('is-prev');
      else if (idx === rightIdx) card.classList.add('is-next');
    });

    dots.forEach((dot, idx) => {
      const on = idx === activeIdx;
      dot.classList.toggle('is-active', on);
      dot.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    syncStageHeight();

    if (prevIdx !== activeIdx) {
      triggerDissolveMorph(nextCard);
      spawnDissolveBurst();
    }
  }

  function startAuto() {
    if (calm || total <= 1) return;
    stopAuto();
    autoTimer = setInterval(() => setSlide(activeIdx + 1), 6000);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  // Kontrol Tombol Panah, Dots, & Klik Kartu Samping
  if (prevBtn) prevBtn.addEventListener('click', () => { setSlide(activeIdx - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { setSlide(activeIdx + 1); startAuto(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      setSlide(+dot.dataset.slide);
      startAuto();
    });
  });

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (idx !== activeIdx) {
        setSlide(idx);
        startAuto();
      }
    });
  });

  // Swipe Layar Sentuh Mobile & Pause Saat Hover
  if (stage) {
    let startX = 0;
    stage.addEventListener('touchstart', e => {
      startX = e.changedTouches[0].clientX;
      stopAuto();
    }, { passive: true });

    stage.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        setSlide(diff > 0 ? activeIdx + 1 : activeIdx - 1);
      }
      startAuto();
    }, { passive: true });

    stage.addEventListener('mouseenter', stopAuto);
    stage.addEventListener('mouseleave', startAuto);
  }

  if ('ResizeObserver' in window) {
    const cardRO = new ResizeObserver(() => syncStageHeight());
    cards.forEach(card => cardRO.observe(card));
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncStageHeight);
  }
  $$('.v20-media img').forEach(img => {
    if (!img.complete) img.addEventListener('load', syncStageHeight);
  });
  window.addEventListener('resize', syncStageHeight);

  setSlide(0);
  startAuto();
})();

// ---------- 8. BACKGROUND GLOW WAVES ----------
const glowCanvas = $('#bg-glow-canvas');
if (glowCanvas) {
  const gCtx = glowCanvas.getContext('2d');
  let gW = glowCanvas.width = window.innerWidth;
  let gH = glowCanvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    gW = glowCanvas.width = window.innerWidth;
    gH = glowCanvas.height = window.innerHeight;
  });

  let step = 0;
  function drawLightWaves() {
    gCtx.clearRect(0, 0, gW, gH);
    step += 0.007;
    const grad = gCtx.createLinearGradient(0, 0, gW, gH);
    grad.addColorStop(0, 'rgba(0, 242, 254, 0.42)');
    grad.addColorStop(0.5, 'rgba(0, 198, 255, 0.32)');
    grad.addColorStop(1, 'rgba(56, 239, 125, 0.22)');

    gCtx.save();
    gCtx.lineWidth = 100;
    gCtx.strokeStyle = grad;
    gCtx.beginPath();
    for (let x = -100; x <= gW + 100; x += 25) {
      const y = Math.sin(x * 0.002 + step) * 130 + (gH * 0.48);
      x === -100 ? gCtx.moveTo(x, y) : gCtx.lineTo(x, y);
    }
    gCtx.stroke();
    gCtx.restore();
    if (!calm) requestAnimationFrame(drawLightWaves);
  }
  drawLightWaves();
}

// ---------- 9. NAVBAR & MOBILE MENU DRAWER ----------
document.addEventListener('DOMContentLoaded', () => {
  const hdr = $('#top');
  const mb = $('#mb');
  const links = $$('#menu li a');
  const scrim = $('#scrim');

  function toggleMenu(open) {
    document.body.classList.toggle('open', open);
    if (mb) {
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      mb.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    }
  }

  mb?.addEventListener('click', e => {
    e.stopPropagation();
    toggleMenu(!document.body.classList.contains('open'));
  });
  scrim?.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 1024) toggleMenu(false); });

  $$('#menu a').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      const targetEl = href?.startsWith('#') ? document.querySelector(href) : null;
      toggleMenu(false);
      if (targetEl) {
        e.preventDefault();
        setTimeout(() => targetEl.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }), 100);
      }
    });
  });

  const handleScrollShade = () => hdr?.classList.toggle('sc', window.scrollY > 10);
  window.addEventListener('scroll', handleScrollShade, { passive: true });
  handleScrollShade();

  const sections = $$('main section, #splash');
  if (sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-30% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  if (typeof gsap !== 'undefined' && !calm && window.innerWidth > 1024) {
    gsap.timeline()
      .from('#top', { y: -100, opacity: 0, duration: 0.8, ease: 'power4.out' })
      .from('.logo', { x: -30, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .from('#menu ul li', { y: -15, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(1.7)', clearProps: 'all' }, '-=0.3')
      .from('.cta.d', { scale: 0.85, opacity: 0, duration: 0.5, clearProps: 'all' }, '-=0.2');
  }
});