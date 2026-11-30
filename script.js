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

// ---------- 6. SWITCHER PENCAPAIAN ----------
const A = [
  { y: '2026', t: 'Aplikasi Pembelajaran Hijaiyah Extended Reality (XR)', d: 'Mengembangkan media edukasi interaktif berbasis Oculus Quest 2 menggunakan Unity dan Blender (dengan optimasi scripting Python bpy), terintegrasi dengan panduan audio makhraj.' },
  { y: '2024', t: 'Juara 1 PORMA UMSIDA', d: 'Meraih Juara 1 pada ajang Pekan Olahraga Mahasiswa Universitas Muhammadiyah Sidoarjo.' }
];

function pick(i) {
  $$('.stack button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.i === i));
  const p = $('#ap');
  if (p) {
    p.style.animation = 'none';
    void p.offsetWidth;
    p.style.animation = 'sw 0.4s ease both';
    p.innerHTML = `<span class="yr">${A[i].y}</span><h3>${A[i].t}</h3><p>${A[i].d}</p>`;
  }
}
$$('.stack button, .tabs button').forEach(b => b.addEventListener('click', () => pick(+b.dataset.i)));

// ---------- 7. SALIN KONTAK & TOAST ----------
const toast = $('#toast');
let tt;
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
  if (toast) {
    toast.textContent = 'Tersalin: ' + b.dataset.copy;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('show'), 2200);
  }
}));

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