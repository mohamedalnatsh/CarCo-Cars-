const navToggle = document.getElementById('mobile-nav-toggle');
const primaryNav = document.getElementById('primary-nav');
const signupBtn = document.getElementById('header-signup-btn');
const contactBtn = document.getElementById('header-contact-btn');
const footerYearEl = document.getElementById('footer-year');

const requestSection = document.getElementById('request-section');
const requestForm = document.getElementById('request-form');
const nameInput = document.getElementById('req-name');
const mobileInput = document.getElementById('req-mobile');
const modelSelect = document.getElementById('req-model');
const dateInput = document.getElementById('req-date');
const timeSelect = document.getElementById('req-time');
const notesInput = document.getElementById('req-notes');
const estimateInput = document.getElementById('req-estimate');
const successBox = document.getElementById('req-success-box');

const errorMap = {
  name: document.getElementById('req-name-error'),
  mobile: document.getElementById('req-mobile-error'),
  model: document.getElementById('req-model-error'),
  date: document.getElementById('req-date-error'),
  time: document.getElementById('req-time-error'),
  notes: document.getElementById('req-notes-error'),
};

const fieldMap = {
  name: nameInput,
  mobile: mobileInput,
  model: modelSelect,
  date: dateInput,
  time: timeSelect,
  notes: notesInput,
};

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function setFieldError(key, message) {
  const input = fieldMap[key];
  const errEl = errorMap[key];
  if (!input || !errEl) return;

  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errEl.textContent = message;
  } else {
    input.setAttribute('aria-invalid', 'false');
    errEl.textContent = '';
  }
}

function validateField(key) {
  if (key === 'name') {
    const val = nameInput.value.trim();
    if (val.length < 2) {
      setFieldError('name', 'Please enter your full name (at least 2 characters).');
      return false;
    }
    setFieldError('name', '');
    return true;
  }

  if (key === 'mobile') {
    const cleaned = mobileInput.value.replace(/[\s\-().]/g, '').trim();
    if (!/^\+?\d{7,15}$/.test(cleaned)) {
      setFieldError('mobile', 'Enter a valid mobile number (7 to 15 digits).');
      return false;
    }
    setFieldError('mobile', '');
    return true;
  }

  if (key === 'model') {
    if (!modelSelect.value) {
      setFieldError('model', 'Please select a car model.');
      return false;
    }
    setFieldError('model', '');
    return true;
  }

  if (key === 'date') {
    const val = dateInput.value;
    if (!val) {
      setFieldError('date', 'Please choose a preferred date.');
      return false;
    }
    if (val < getTodayDateString()) {
      setFieldError('date', 'Preferred date cannot be in the past.');
      return false;
    }
    setFieldError('date', '');
    return true;
  }

  if (key === 'time') {
    if (!timeSelect.value) {
      setFieldError('time', 'Please choose a time window.');
      return false;
    }
    setFieldError('time', '');
    return true;
  }

  if (key === 'notes') {
    if (notesInput.value.trim().length > 300) {
      setFieldError('notes', 'Notes cannot exceed 300 characters.');
      return false;
    }
    setFieldError('notes', '');
    return true;
  }

  return true;
}

function jumpToRequestForm(prefillNote = '') {
  if (primaryNav) {
    primaryNav.classList.remove('is-open');
  }
  if (navToggle) {
    navToggle.setAttribute('aria-expanded', 'false');
  }
  if (prefillNote && notesInput && !notesInput.value.trim()) {
    notesInput.value = prefillNote;
  }
  if (requestSection) {
    requestSection.scrollIntoView({ behavior: 'smooth' });
  }
  if (nameInput) {
    nameInput.focus({ preventScroll: true });
  }
}

function wireNavigationAndFooter() {
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    for (const link of primaryNav.querySelectorAll('.nav-link')) {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    }
  }

  if (signupBtn) {
    signupBtn.addEventListener('click', () => {
      jumpToRequestForm('Membership / showroom sign-up inquiry.');
    });
  }

  if (contactBtn) {
    contactBtn.addEventListener('click', (e) => {
      e.preventDefault();
      jumpToRequestForm();
    });
  }
}

function wireRequestForm() {
  if (!requestForm) return;

  if (dateInput) {
    dateInput.min = getTodayDateString();
  }

  for (const [key, input] of Object.entries(fieldMap)) {
    if (!input) continue;
    const ev = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'input';
    input.addEventListener(ev, () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  }

  requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    successBox.hidden = true;

    const order = ['name', 'mobile', 'model', 'date', 'time', 'notes'];
    let firstInvalid = null;

    for (const key of order) {
      const ok = validateField(key);
      if (!ok && !firstInvalid) {
        firstInvalid = fieldMap[key];
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const name = nameInput.value.trim();
    const model = modelSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const hasEstimate = Boolean(estimateInput && estimateInput.value.trim());

    successBox.textContent =
      `Demo request recorded for ${name} — ${model} on ${date} (${time})` +
      (hasEstimate ? ' with financing estimate attached. ' : '. ') +
      'No data was sent to a server.';
    successBox.hidden = false;
    requestForm.reset();
    if (dateInput) {
      dateInput.min = getTodayDateString();
    }
  });
}

wireNavigationAndFooter();
wireRequestForm();
