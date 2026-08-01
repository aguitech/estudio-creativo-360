// =================================================================
// PLANESCOFI S.C. — Site JavaScript (vanilla, zero dependencies)
// =================================================================

(function() {
  'use strict';

  /* ----------------- FOOTER YEAR ----------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ----------------- NAVBAR SCROLL ----------------- */
  const navbar = document.getElementById('navbar');
  function handleScroll() {
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ----------------- MOBILE MENU ----------------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      navToggle.textContent = navMenu.classList.contains('open') ? '✕' : '☰';
    });
    // Cerrar al click en link
    navMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.textContent = '☰';
      });
    });
  }

  /* ----------------- COUNTER ANIMATION ----------------- */
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const duration = 1800;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);
      const value = target * eased;

      // Formatear: enteros sin decimales, decimales si los trae
      let display;
      if (Number.isInteger(target)) {
        display = Math.floor(value).toLocaleString('es-MX');
      } else {
        display = value.toFixed(1);
      }
      el.textContent = display;

      if (progress < 1) requestAnimationFrame(update);
      else {
        // Valor final exacto
        if (Number.isInteger(target)) {
          el.textContent = target.toLocaleString('es-MX');
        } else {
          el.textContent = target.toFixed(1);
        }
      }
    }
    requestAnimationFrame(update);
  }

  /* ----------------- SCROLL REVEAL ----------------- */
  const reveals = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('.stat-num[data-target]');

  const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Si es contador, animar
        if (entry.target.classList.contains('stat-num') ||
            entry.target.querySelector && entry.target.querySelector('.stat-num')) {
          const nums = entry.target.classList.contains('stat-num')
            ? [entry.target]
            : entry.target.querySelectorAll('.stat-num[data-target]');
          nums.forEach(num => {
            if (!num.dataset.animated) {
              num.dataset.animated = '1';
              animateCounter(num);
            }
          });
        }

        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  reveals.forEach(el => observer.observe(el));
  counters.forEach(el => observer.observe(el));

  /* ----------------- MAGNETIC BUTTONS ----------------- */
  const magneticButtons = document.querySelectorAll('.btn-primary, .nav-cta');
  magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* ----------------- SMOOTH SCROLL ----------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ----------------- TOAST ----------------- */
  const toast = document.getElementById('toast');
  function showToast(msg, type = '') {
    if (!toast) return;
    toast.textContent = (type === 'success' ? '✓ ' : type === 'error' ? '⚠ ' : '') + msg;
    toast.className = 'toast show ' + type;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  // Expose para el form handler
  window.showToast = showToast;

  /* ----------------- CONSOLE EASTER EGG ----------------- */
  console.log(
    '%c🧮 PLANESCOFI S.C. %c· Asesoría fiscal y contable',
    'color:#0066ff;font-weight:900;font-size:18px',
    'color:#9aa3b8;font-size:14px'
  );
  console.log(
    '%cSitio construido por AGUITECH 🚀',
    'color:#00d4ff;font-size:12px'
  );
})();

/* ----------------- FORM HANDLER (global) ----------------- */
function submitContact(event) {
  event.preventDefault();
  const form = event.target;
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const company = document.getElementById('company').value.trim();
  const service = document.getElementById('service').value;
  const message = document.getElementById('message').value.trim();

  // Validación
  if (!name || !email) {
    window.showToast('Por favor completa tu nombre y email.', 'error');
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    window.showToast('Email inválido, revísalo.', 'error');
    return false;
  }

  // Construir mensaje pre-llenado para WhatsApp (opcional, no lo enviamos automático)
  const waText = encodeURIComponent(
    `Hola PLANESCOFI! 👋\n\n` +
    `Nombre: ${name}\n` +
    `${company ? `Empresa: ${company}\n` : ''}` +
    `Email: ${email}\n` +
    `${phone ? `Teléfono: ${phone}\n` : ''}` +
    `Servicio: ${service}\n` +
    `${message ? `Mensaje: ${message}\n` : ''}` +
    `\nMe interesa agendar una asesoría gratuita.`
  );

  // Construir mailto fallback
  const subject = encodeURIComponent(`Solicitud de asesoría — ${name}`);
  const body = encodeURIComponent(
    `Nombre: ${name}\nEmpresa: ${company || '(no indicada)'}\n` +
    `Email: ${email}\nTeléfono: ${phone || '(no indicado)'}\n` +
    `Servicio: ${service}\n\nMensaje:\n${message || '(sin mensaje)'}`
  );

  // Intentar abrir WhatsApp Web con el mensaje pre-llenado
  const waUrl = `https://wa.me/?text=${waText}`;

  // Guardar copia local (para debug)
  try {
    const submissions = JSON.parse(localStorage.getItem('planescofi_contacts') || '[]');
    submissions.push({
      timestamp: new Date().toISOString(),
      name, email, phone, company, service, message
    });
    localStorage.setItem('planescofi_contacts', JSON.stringify(submissions));
  } catch(e) {}

  // Mostrar toast de éxito y abrir WhatsApp
  window.showToast('¡Solicitud enviada! Abriendo WhatsApp para confirmar.', 'success');

  setTimeout(() => {
    const win = window.open(waUrl, '_blank');
    if (!win) {
      // Si popup bloqueado, abrir mailto
      window.location.href = `mailto:contacto@planescofi.com.mx?subject=${subject}&body=${body}`;
    }
    form.reset();
  }, 800);

  return false;
}
