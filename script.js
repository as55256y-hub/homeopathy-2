/* ============================================
   SCRIPT.JS — Dr. Manish Patil Clinic Website
============================================ */

// ── DOM READY ──
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHamburger();
  initDatePicker();
  initSlotDisabling();
  initForm();
  initAOS();
  initBackToTop();
});

// ── NAVBAR ──
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  // Active link highlighting
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => observer.observe(s));
}

// ── HAMBURGER MENU ──
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Add mobile CTA inside nav
  const mobileCta = document.createElement('a');
  mobileCta.href = '#appointment';
  mobileCta.className = 'btn btn-primary nav-cta-mobile';
  mobileCta.style.display = 'none';
  mobileCta.textContent = '📅 Book Appointment';
  navLinks.appendChild(mobileCta);

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    hamburger.setAttribute('aria-expanded', navLinks.classList.contains('open'));
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

// ── DATE PICKER ──
function initDatePicker() {
  const dateInput = document.getElementById('apptDate');
  if (!dateInput) return;

  // Disable past dates
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;

  // Disable 90 days limit
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 90);
  const mxY = maxDate.getFullYear();
  const mxM = String(maxDate.getMonth() + 1).padStart(2, '0');
  const mxD = String(maxDate.getDate()).padStart(2, '0');
  dateInput.max = `${mxY}-${mxM}-${mxD}`;

  dateInput.addEventListener('change', () => {
    updateEveningSlots(dateInput.value);
  });
}

// ── SLOT DISABLING (Sundays = no evening) ──
function initSlotDisabling() {
  const timeSelect = document.getElementById('apptTime');
  const dateInput = document.getElementById('apptDate');
  if (!timeSelect || !dateInput) return;
}

function updateEveningSlots(dateStr) {
  const timeSelect = document.getElementById('apptTime');
  const slotNote = document.getElementById('slotNote');
  const eveningSlots = document.getElementById('eveningSlots');
  if (!dateStr || !timeSelect || !eveningSlots) return;

  const selectedDate = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = selectedDate.getDay(); // 0 = Sunday

  if (dayOfWeek === 0) {
    // Disable evening slots on Sunday
    eveningSlots.querySelectorAll('option').forEach(opt => {
      opt.disabled = true;
    });
    eveningSlots.style.opacity = '0.4';
    slotNote.textContent = '⚠️ Evening slots are not available on Sundays. Morning slots only (9AM–1PM).';
    // Reset if currently selected evening
    const val = timeSelect.value;
    if (['17:00','17:30','18:00','18:30','19:00','19:30','20:00'].includes(val)) {
      timeSelect.value = '';
    }
  } else {
    // Re-enable evening slots
    eveningSlots.querySelectorAll('option').forEach(opt => {
      opt.disabled = false;
    });
    eveningSlots.style.opacity = '1';
    slotNote.textContent = '';
  }
}

// ── APPOINTMENT FORM ──
function initForm() {
  const form = document.getElementById('appointmentForm');
  const success = document.getElementById('apptSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;

    const btn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    btn.disabled = true;
    btnText.textContent = '⏳ Submitting...';

    // Simulate API call
    setTimeout(() => {
      form.style.display = 'none';
      success.style.display = 'block';
    }, 1500);
  });
}

function validateForm(form) {
  let valid = true;

  // Clear previous errors
  form.querySelectorAll('.field-error').forEach(el => el.remove());
  form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

  const name = form.querySelector('#patientName');
  const phone = form.querySelector('#patientPhone');
  const date = form.querySelector('#apptDate');
  const time = form.querySelector('#apptTime');

  if (!name.value.trim() || name.value.trim().length < 2) {
    showError(name, 'Please enter your full name (min 2 characters)');
    valid = false;
  }

  const phoneRegex = /^(\+91|0)?[6-9]\d{9}$/;
  if (!phoneRegex.test(phone.value.replace(/\s/g, ''))) {
    showError(phone, 'Please enter a valid Indian mobile number');
    valid = false;
  }

  if (!date.value) {
    showError(date, 'Please select a preferred date');
    valid = false;
  }

  if (!time.value) {
    showError(time, 'Please select a time slot');
    valid = false;
  }

  return valid;
}

function showError(input, message) {
  input.classList.add('input-error');
  const err = document.createElement('span');
  err.className = 'field-error';
  err.textContent = message;
  err.style.cssText = 'display:block; font-size:12px; color:#e53e3e; margin-top:4px;';
  input.parentNode.appendChild(err);
  input.addEventListener('input', () => {
    err.remove();
    input.classList.remove('input-error');
  }, { once: true });
}

// Add error style
const errorStyle = document.createElement('style');
errorStyle.textContent = `.input-error { border-color: #e53e3e !important; background: #fff5f5 !important; }`;
document.head.appendChild(errorStyle);

function resetForm() {
  const form = document.getElementById('appointmentForm');
  const success = document.getElementById('apptSuccess');
  const btn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  if (form && success) {
    form.reset();
    form.style.display = 'block';
    success.style.display = 'none';
    btn.disabled = false;
    btnText.textContent = '📅 Confirm Appointment';
  }
}

// ── SCROLL ANIMATIONS (AOS) ──
function initAOS() {
  const elements = document.querySelectorAll('[data-aos]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('aos-visible');
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ── BACK TO TOP ──
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) btn.classList.add('visible');
    else btn.classList.remove('visible');
  });
}

// ── SMOOTH SCROLL for anchor links ──
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = document.getElementById('navbar')?.offsetHeight || 80;
    const top = target.getBoundingClientRect().top + window.scrollY - navH - 10;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ── NAV ACTIVE STYLE ──
const navActiveStyle = document.createElement('style');
navActiveStyle.textContent = `.nav-links a.active { color: var(--primary); background: var(--primary-light); }`;
document.head.appendChild(navActiveStyle);
