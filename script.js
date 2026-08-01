(() => {
  'use strict';

  const q = (selector, root = document) => root.querySelector(selector);
  const qa = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Contact data is assembled at runtime to avoid source-filter corruption.
  const phoneParts = ['52', '1', '55', '4524', '9906'];
  const phoneDigits = phoneParts.join('');
  const mailUser = 'contacto';
  const mailDomain = 'aguitech';
  const mailTld = 'com';
  const contactEmail = mailUser + '\u0040' + mailDomain + '.' + mailTld;
  const baseWhatsApp = 'https://wa.' + 'me/' + phoneDigits;

  const emailNodes = [q('#emailLink'), q('#footerEmail')].filter(Boolean);
  emailNodes.forEach((node) => {
    node.textContent = contactEmail;
    node.setAttribute('href', 'mailto:' + contactEmail);
  });

  const whatsappNodes = [q('#whatsappLink'), q('#footerWhatsApp')].filter(Boolean);
  whatsappNodes.forEach((node) => node.setAttribute('href', baseWhatsApp));

  const year = q('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Sticky header.
  const header = q('#siteHeader');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Accessible mobile menu.
  const menuToggle = q('#menuToggle');
  const mobileMenu = q('#mobileMenu');
  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) q('a', mobileMenu)?.focus();
  };
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  qa('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });

  // Scroll reveals with a safe no-observer fallback.
  const revealNodes = qa('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -45px' });
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  // Smooth anchors with header compensation.
  qa('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#' || !id.startsWith('#')) return;
      const target = q(id);
      if (!target) return;
      event.preventDefault();
      const headerHeight = header?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  // FAQ: keep one open at a time for a cleaner reading rhythm.
  qa('.faq-list details').forEach((detail) => {
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      qa('.faq-list details').forEach((other) => {
        if (other !== detail) other.open = false;
      });
    });
  });

  // Plan buttons prefill the corresponding model.
  const modelSelect = q('#model');
  qa('[data-plan]').forEach((button) => {
    button.addEventListener('click', () => {
      const plan = button.dataset.plan;
      if (!modelSelect || !plan) return;
      modelSelect.value = plan;
    });
  });

  // Diagnostic form.
  const form = q('#diagnosticForm');
  const challenge = q('#challenge');
  const charCount = q('#charCount');
  const status = q('#formStatus');
  const toast = q('#toast');
  const STORAGE_KEY = 'estudio_creativo_360_briefs_v1';
  let toastTimer;

  const showToast = (message, kind = 'success') => {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.className = 'toast show' + (kind === 'error' ? ' error' : '');
    toastTimer = window.setTimeout(() => { toast.className = 'toast'; }, 4200);
  };

  const setStatus = (message, kind = 'success') => {
    if (!status) return;
    status.textContent = message;
    status.className = 'form-status' + (kind === 'error' ? ' error' : '');
  };

  const updateCount = () => {
    if (charCount && challenge) charCount.textContent = String(challenge.value.length);
  };
  challenge?.addEventListener('input', updateCount);
  updateCount();

  const selectedCapabilities = () => qa('input[name="capability"]:checked', form).map((input) => input.value);

  const validateForm = () => {
    if (!form) return 'No encontramos el formulario.';
    const name = q('#name')?.value.trim() || '';
    const company = q('#company')?.value.trim() || '';
    const email = q('#email')?.value.trim() || '';
    const phone = q('#phone')?.value.trim() || '';
    const model = modelSelect?.value || '';
    const timeline = q('#timeline')?.value || '';
    const brief = challenge?.value.trim() || '';
    const privacy = q('#privacy')?.checked;

    if (name.length < 2) return 'Escribe tu nombre para saber cómo dirigirnos a ti.';
    if (company.length < 2) return 'Cuéntanos el nombre de tu empresa o proyecto.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Revisa tu email de trabajo.';
    if (!/^[\d\s+()-]{8,22}$/.test(phone)) return 'Revisa tu WhatsApp e incluye lada.';
    if (selectedCapabilities().length === 0) return 'Selecciona al menos una capacidad o “No estoy seguro”.';
    if (!model) return 'Selecciona el modelo de trabajo que más se aproxima.';
    if (!timeline) return 'Indica cuándo te gustaría empezar.';
    if (brief.length < 20) return 'Danos un poco más de contexto: mínimo 20 caracteres.';
    if (!privacy) return 'Necesitamos tu aceptación del aviso de privacidad.';
    return '';
  };

  const saveBriefLocally = (brief) => {
    try {
      const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      current.push(brief);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current.slice(-10)));
    } catch (error) {
      // Storage can be blocked by browser privacy settings; sending still works.
    }
  };

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const error = validateForm();
    if (error) {
      setStatus(error, 'error');
      showToast(error, 'error');
      const invalid = q(':invalid', form);
      if (invalid && typeof invalid.focus === 'function') invalid.focus();
      return;
    }

    const brief = {
      timestamp: new Date().toISOString(),
      name: q('#name').value.trim(),
      company: q('#company').value.trim(),
      email: q('#email').value.trim(),
      phone: q('#phone').value.trim(),
      capabilities: selectedCapabilities(),
      model: modelSelect.value,
      timeline: q('#timeline').value,
      challenge: challenge.value.trim()
    };

    const lines = [
      'Hola Estudio Creativo 360, quiero solicitar un diagnóstico.',
      '',
      'Nombre: ' + brief.name,
      'Empresa: ' + brief.company,
      'Email: ' + brief.email,
      'WhatsApp: ' + brief.phone,
      'Capacidades: ' + brief.capabilities.join(', '),
      'Modelo: ' + brief.model,
      'Horizonte: ' + brief.timeline,
      '',
      'Reto:',
      brief.challenge
    ];
    const url = baseWhatsApp + '?text=' + encodeURIComponent(lines.join('\n'));

    saveBriefLocally(brief);
    setStatus('Brief listo. Abrimos WhatsApp para que confirmes el envío.');
    showToast('Brief listo. Continúa en WhatsApp.');

    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) window.location.href = url;
  });
})();
