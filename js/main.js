/**
 * MAISON KEFTANI — main.js
 * Interactivity: navigation, scroll effects, gallery lightbox, form handling
 */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── Sticky header ───────────────────────────────────── */
  const header = qs('.site-header');

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ── Mobile navigation ───────────────────────────────── */
  const navToggle  = qs('.nav-toggle');
  const navMobile  = qs('.nav-mobile');
  const navClose   = qs('.nav-mobile-close');

  function openMobileNav() {
    navMobile.classList.add('open');
    navToggle.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    navMobile.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  }

  navToggle && navToggle.addEventListener('click', openMobileNav);
  navClose  && navClose.addEventListener('click',  closeMobileNav);

  // Close on link click
  qsa('.nav-mobile a').forEach(link => link.addEventListener('click', closeMobileNav));

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMobileNav();
  });

  /* ── Active nav link on scroll ───────────────────────── */
  const sections   = qsa('section[id]');
  const navLinks   = qsa('.nav-links a, .nav-mobile a');

  function setActiveNav() {
    const scrollPos = window.scrollY + 120;
    sections.forEach(sec => {
      const top    = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      const id     = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', setActiveNav, { passive: true });
  setActiveNav();

  /* ── Smooth scroll for anchor links ──────────────────── */
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = qs(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── Scroll reveal animations ────────────────────────── */
  const revealEls = qsa('.reveal, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(el => revealObserver.observe(el));

  /* ── Staggered child animations ──────────────────────── */
  qsa('[data-stagger]').forEach(parent => {
    qsa(':scope > *', parent).forEach((child, i) => {
      child.style.transitionDelay = `${i * 100}ms`;
      child.classList.add('reveal');
      revealObserver.observe(child);
    });
  });

  /* ── Lookbook item labels ────────────────────────────── */
  const lookbookLabels = [
    'Collection Été 2025',
    'Kaftan Royal',
    'Robe de Cérémonie',
    'Collection Hammam',
    'Robe de Soirée'
  ];

  qsa('.lookbook-overlay-text').forEach((el, i) => {
    el.textContent = lookbookLabels[i] || 'Découvrir';
  });

  /* ── Newsletter form ─────────────────────────────────── */
  const newsletterForm = qs('.newsletter-form');

  newsletterForm && newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = qs('.newsletter-input', newsletterForm);
    const email = input.value.trim();

    if (!isValidEmail(email)) {
      showToast('Veuillez saisir une adresse e-mail valide.', 'error');
      return;
    }

    showToast('Merci de votre inscription ! 🌹', 'success');
    input.value = '';
  });

  /* ── Contact form ────────────────────────────────────── */
  const contactForm = qs('.contact-form');

  contactForm && contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const name    = qs('[name="name"]',    contactForm)?.value.trim();
    const email   = qs('[name="email"]',   contactForm)?.value.trim();
    const message = qs('[name="message"]', contactForm)?.value.trim();

    if (!name || !email || !message) {
      showToast('Veuillez remplir tous les champs obligatoires.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showToast('Veuillez saisir une adresse e-mail valide.', 'error');
      return;
    }

    showToast('Message envoyé avec succès ! Nous vous répondrons bientôt. ✨', 'success');
    contactForm.reset();
  });

  /* ── "Ajouter au panier" buttons ─────────────────────── */
  qsa('.card-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const card  = btn.closest('.collection-card');
      const title = qs('h3', card)?.textContent || 'Article';
      showToast(`"${title}" ajouté à votre wishlist ! 💛`, 'success');
    });
  });

  /* ── Hero scroll hint ────────────────────────────────── */
  const scrollHint = qs('.hero-scroll-hint');
  scrollHint && scrollHint.addEventListener('click', () => {
    const about = qs('#about');
    if (about) {
      const top = about.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });

  /* ── Counter animation ───────────────────────────────── */
  const statValues = qsa('.hero-stat-value');

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const statObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statValues.forEach(el => statObserver.observe(el));

  /* ── Toast utility ───────────────────────────────────── */
  function showToast(message, type = 'success') {
    const existing = qs('.toast');
    if (existing) existing.remove();

    const icon = type === 'success'
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = type === 'success' ? 'var(--gold)' : '#e55';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  /* ── Utility: email validation ───────────────────────── */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ── Parallax subtle on hero ─────────────────────────── */
  const heroPattern = qs('.hero-pattern');

  if (heroPattern && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      heroPattern.style.transform = `translateY(${y * 0.3}px)`;
    }, { passive: true });
  }

  /* ── Year in footer ───────────────────────────────────── */
  const yearEl = qs('.footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
