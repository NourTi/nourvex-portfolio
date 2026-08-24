(() => {
  const body = document.body;
  const menuToggle = document.getElementById('menuToggle');
  const menuPanel = document.getElementById('menuPanel');
  const avatarStage = document.getElementById('avatarStage');
  const avatarFrame = document.getElementById('avatarFrame');
  const avatarSpeech = document.getElementById('avatarSpeech');
  const cursorGlow = document.querySelector('.cursor-glow');
  const form = document.getElementById('signupForm');
  const formStatus = document.getElementById('formStatus');

  const closeMenu = () => {
    if (!menuToggle || !menuPanel) return;
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    menuPanel.classList.remove('is-open');
    menuPanel.setAttribute('aria-hidden', 'true');
    body.classList.remove('menu-open');
  };

  const toggleMenu = () => {
    if (!menuToggle || !menuPanel) return;
    const open = !menuPanel.classList.contains('is-open');
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuPanel.classList.toggle('is-open', open);
    menuPanel.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('menu-open', open);
  };

  menuToggle?.addEventListener('click', toggleMenu);
  menuPanel?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const skillTabs = document.querySelectorAll('[data-skill-filter]');
  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.skillFilter;
      skillTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.skill-card').forEach((card) => {
        const visible = filter === 'all' || card.dataset.skill === filter;
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  const projectFilters = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('.project-card:not(.project-card-duplicate)');
  const projectTrack = document.getElementById('projectTrack');
  const projectViewport = document.querySelector('.project-viewport');
  const projectPrev = document.getElementById('projectPrev');
  const projectNext = document.getElementById('projectNext');
  const moveProjects = (direction) => {
    if (!projectViewport) return;
    projectViewport.scrollBy({ left: direction * Math.min(projectViewport.clientWidth * 0.82, 380), behavior: 'smooth' });
  };
  projectPrev?.addEventListener('click', () => moveProjects(-1));
  projectNext?.addEventListener('click', () => moveProjects(1));
  projectFilters.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.projectFilter;
      projectFilters.forEach((item) => item.classList.toggle('is-active', item === tab));
      projectCards.forEach((card) => {
        const visible = filter === 'all' || card.dataset.projectCategory === filter;
        card.classList.toggle('is-hidden', !visible);
      });
      projectTrack?.classList.toggle('is-filtered', filter !== 'all');
      projectViewport?.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  const revealItems = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));

  const canMove = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canMove && avatarStage && avatarFrame) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    avatarStage.addEventListener('pointermove', (event) => {
      const rect = avatarStage.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
    });
    avatarStage.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });
    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      avatarFrame.style.transform = `translate3d(${currentX * 0.45}px, ${currentY * 0.45}px, 0) rotate(${5 + currentX * 0.2}deg)`;
      requestAnimationFrame(tick);
    };
    tick();

    document.addEventListener('pointermove', (event) => {
      if (!cursorGlow) return;
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      cursorGlow.style.opacity = '1';
    });
    document.addEventListener('pointerleave', () => { if (cursorGlow) cursorGlow.style.opacity = '0'; });
  }

  let laughTimeout;
  const laugh = () => {
    if (!avatarSpeech) return;
    avatarSpeech.classList.add('is-laughing');
    avatarSpeech.textContent = 'ha ha — nice.';
    window.clearTimeout(laughTimeout);
    laughTimeout = window.setTimeout(() => {
      avatarSpeech.classList.remove('is-laughing');
      avatarSpeech.textContent = 'hey — ship it.';
    }, 1800);
  };
  avatarStage?.addEventListener('click', laugh);
  document.querySelectorAll('.button, .work-arrow, .service-link').forEach((control) => {
    control.addEventListener('mouseenter', () => {
      if (Math.random() > .55) laugh();
    });
  });

  const countStats = () => {
    document.querySelectorAll('.proof-row strong').forEach((stat) => {
      const raw = stat.textContent.trim();
      if (!/^\d+%?$/.test(raw) || stat.dataset.counted) return;
      stat.dataset.counted = 'true';
      const suffix = raw.includes('%') ? '%' : '';
      const target = Number(raw.replace('%', ''));
      const start = performance.now();
      const duration = 900;
      const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        stat.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    });
  };
  const proof = document.querySelector('.proof-row');
  if (proof) {
    const proofObserver = new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      countStats();
      observer.disconnect();
    }, { threshold: 0.4 });
    proofObserver.observe(proof);
  }

  form?.addEventListener('submit', () => {
    if (!formStatus) return;
    formStatus.textContent = 'Sending your idea...';
    window.setTimeout(() => {
      formStatus.textContent = 'Thanks — I’ll get back to you within 24 hours.';
    }, 900);
  });
})();
