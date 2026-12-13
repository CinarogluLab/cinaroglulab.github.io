(function () {
  'use strict';

  const CONFIG = window.JOIN_US_CONFIG || {};
  const DRAFT_KEY = 'cinaroglulab_joinus_draft_v1';
  const PAGE_LOADED_AT = Date.now();
  let currentLang = 'en';
  let turnstileWidgetId = null;

  const SKILLS = [
    { id: 'Linux / Bash', en: 'Linux / Command Line (Bash)', tr: 'Linux / Komut Satırı (Bash)' },
    { id: 'Python', en: 'Python & Scientific Libraries (NumPy/Pandas)', tr: 'Python ve Bilimsel Kütüphaneler (NumPy/Pandas)' },
    { id: 'MD Simulations', en: 'Molecular Dynamics (GROMACS / AMBER / OpenMM)', tr: 'Moleküler Dinamik (GROMACS / AMBER / OpenMM)' },
    { id: 'Docking / CADD', en: 'Molecular Docking / Cheminformatics (Vina / RDKit)', tr: 'Moleküler Docking / Kemoinformatik (Vina / RDKit)' },
    { id: 'Stat-Mech / Thermo', en: 'Physical Chemistry / Statistical Thermodynamics', tr: 'Fizikokimya / İstatistiksel Termodinamik' },
    { id: 'Git / Open-Source', en: 'Git / GitHub & Software Engineering', tr: 'Git / GitHub ve Yazılım Geliştirme' },
  ];

  const form = document.getElementById('joinForm');
  const statusBanner = document.getElementById('statusBanner');
  const successCard = document.getElementById('successCard');
  const successText = document.getElementById('successText');
  const submitBtn = document.getElementById('submitBtn');

  function showBanner(kind, text) {
    statusBanner.className = 'alert alert-' + kind;
    statusBanner.textContent = text;
    statusBanner.classList.remove('hidden');
    statusBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function hideBanner() {
    statusBanner.classList.add('hidden');
  }

  function countWords(text) {
    const t = String(text || '').trim();
    return t ? t.split(/\s+/).length : 0;
  }

  // Build technical skills matrix (0..3)
  function renderSkills() {
    const container = document.getElementById('skillsMatrix');
    container.innerHTML = '';
    for (const sk of SKILLS) {
      const row = document.createElement('div');
      row.className = 'skill-row';

      const nameEl = document.createElement('div');
      nameEl.className = 'skill-name';
      nameEl.dataset.en = sk.en;
      nameEl.dataset.tr = sk.tr;
      nameEl.textContent = currentLang === 'tr' ? sk.tr : sk.en;

      const opts = document.createElement('div');
      opts.className = 'skill-opts';
      for (let level = 0; level <= 3; level++) {
        const lbl = document.createElement('label');
        lbl.className = 'skill-pill';
        const inp = document.createElement('input');
        inp.type = 'radio';
        inp.name = 'skill_' + sk.id;
        inp.value = String(level);
        if (level === 0) inp.checked = true;
        inp.addEventListener('change', saveDraft);
        lbl.appendChild(inp);
        lbl.appendChild(document.createTextNode(String(level)));
        opts.appendChild(lbl);
      }

      row.appendChild(nameEl);
      row.appendChild(opts);
      container.appendChild(row);
    }
  }

  // Bilingual switch (EN / TR)
  function applyLanguage(lang) {
    currentLang = lang === 'tr' ? 'tr' : 'en';
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setLang === currentLang);
    });
    document.querySelectorAll('[data-en]').forEach((el) => {
      const txt = el.dataset[currentLang];
      if (txt !== undefined) el.textContent = txt;
    });
    updateAllWordCounters();
  }

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.setLang);
      saveDraft();
    });
  });

  // Conditional role blocks
  function updateRoleBlock() {
    const selected = form.querySelector('input[name="role"]:checked');
    const val = selected ? selected.value : '';
    document.querySelectorAll('#roleGrid .role-card').forEach((card) => {
      const radio = card.querySelector('input[type="radio"]');
      card.classList.toggle('selected', Boolean(radio && radio.checked));
    });
    ['undergrad', 'msc', 'phd', 'postdoc', 'visiting'].forEach((r) => {
      const blk = document.getElementById('roleBlock-' + r);
      if (blk) blk.classList.toggle('hidden', r !== val);
    });
  }

  form.querySelectorAll('input[name="role"]').forEach((r) => {
    r.addEventListener('change', () => {
      updateRoleBlock();
      saveDraft();
    });
  });

  // Live word counters on Q1, Q2, Q3
  function updateWordCounter(textarea) {
    const max = Number(textarea.dataset.maxWords || 180);
    const wc = countWords(textarea.value);
    const label = document.getElementById('wc-' + textarea.id);
    if (!label) return;
    const unit = currentLang === 'tr' ? 'kelime' : 'words';
    label.textContent = wc + ' / ' + max + ' ' + unit;
    label.classList.toggle('over', wc > max);
  }

  function updateAllWordCounters() {
    document.querySelectorAll('textarea[data-max-words]').forEach(updateWordCounter);
  }

  document.querySelectorAll('textarea[data-max-words]').forEach((ta) => {
    ta.addEventListener('input', () => {
      updateWordCounter(ta);
      saveDraft();
    });
  });

  // Local draft auto-save
  function collectDraft() {
    const fields = {};
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      if (!el.id || el.id === 'website_hp' || el.type === 'checkbox' || el.type === 'radio') return;
      fields[el.id] = el.value;
    });
    const roleEl = form.querySelector('input[name="role"]:checked');
    const interests = Array.from(form.querySelectorAll('input[name="interests"]:checked')).map((i) => i.value);
    const skills = {};
    for (const sk of SKILLS) {
      const checked = form.querySelector('input[name="skill_' + sk.id + '"]:checked');
      skills[sk.id] = checked ? checked.value : '0';
    }
    return {
      lang: currentLang,
      role: roleEl ? roleEl.value : '',
      interests,
      skills,
      fields,
      talentPoolConsent: document.getElementById('talentPoolConsent').checked,
    };
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(collectDraft()));
    } catch (_) {}
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.lang) applyLanguage(d.lang);
      if (d.role) {
        const radio = form.querySelector('input[name="role"][value="' + d.role + '"]');
        if (radio) radio.checked = true;
      }
      if (Array.isArray(d.interests)) {
        form.querySelectorAll('input[name="interests"]').forEach((cb) => {
          cb.checked = d.interests.includes(cb.value);
        });
      }
      if (d.skills && typeof d.skills === 'object') {
        for (const sk of SKILLS) {
          const val = d.skills[sk.id];
          if (val !== undefined) {
            const r = form.querySelector('input[name="skill_' + sk.id + '"][value="' + val + '"]');
            if (r) r.checked = true;
          }
        }
      }
      if (d.fields && typeof d.fields === 'object') {
        Object.keys(d.fields).forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.value = d.fields[id];
        });
      }
      if (d.talentPoolConsent) {
        document.getElementById('talentPoolConsent').checked = true;
      }
      updateRoleBlock();
      updateAllWordCounters();
    } catch (_) {}
  }

  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);

  // Optional Cloudflare Turnstile widget
  function initTurnstile() {
    const siteKey = (CONFIG.turnstileSiteKey || '').trim();
    if (!siteKey) return;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      if (window.turnstile) {
        turnstileWidgetId = window.turnstile.render('#turnstileContainer', {
          sitekey: siteKey,
          theme: 'light',
        });
      }
    };
    document.head.appendChild(script);
  }

  // Submit handler
  form.addEventListener('submit', async (evt) => {
    evt.preventDefault();
    hideBanner();

    const endpoint = (CONFIG.appsScriptUrl || '').trim();
    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR')) {
      return showBanner('warn', 'Form backend URL is not configured yet in config.js.');
    }

    const roleEl = form.querySelector('input[name="role"]:checked');
    if (!roleEl) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen başvurduğunuz pozisyonu seçin.' : 'Please select the position you are applying for.');
    }

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const institution = document.getElementById('institution').value.trim();
    const cvUrl = document.getElementById('cvUrl').value.trim();
    const qLabFit = document.getElementById('qLabFit').value.trim();
    const qDebugging = document.getElementById('qDebugging').value.trim();
    const qOwnership = document.getElementById('qOwnership').value.trim();
    const privacyConsent = document.getElementById('privacyConsent').checked;

    if (!fullName || !email || !institution) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen ad, e-posta ve kurum bilgilerinizi eksiksiz doldurun.' : 'Please complete your name, email, and institution.');
    }
    if (cvUrl && !/^https:\/\//i.test(cvUrl)) {
      return showBanner('error', currentLang === 'tr' ? 'CV bağlantısı https:// ile başlamalıdır.' : 'CV link must start with https://');
    }
    if (!qLabFit || !qDebugging || !qOwnership) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen üç kısa sorunun tamamını yanıtlayın.' : 'Please answer all three short screening questions.');
    }
    if (countWords(qLabFit) > 180 || countWords(qDebugging) > 180 || countWords(qOwnership) > 180) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen her kısa yanıtı 180 kelimenin altında tutun.' : 'Please keep each short answer under 180 words.');
    }
    if (!privacyConsent) {
      return showBanner('error', currentLang === 'tr' ? 'Devam etmek için Aydınlatma Metnini onaylamanız gerekir.' : 'Please check the Privacy Notice acknowledgement box before submitting.');
    }

    const role = roleEl.value;
    const roleDetails = {};
    document.querySelectorAll('[data-role-field="' + role + '"]').forEach((el) => {
      const k = el.dataset.key || el.id;
      const v = el.value.trim();
      if (v) roleDetails[k] = v;
    });

    const skills = {};
    for (const sk of SKILLS) {
      const checked = form.querySelector('input[name="skill_' + sk.id + '"]:checked');
      skills[sk.id] = checked ? Number(checked.value) : 0;
    }

    const turnstileToken =
      window.turnstile && turnstileWidgetId !== null
        ? window.turnstile.getResponse(turnstileWidgetId)
        : '';
    if ((CONFIG.turnstileSiteKey || '').trim() && !turnstileToken) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen insan doğrulamasını tamamlayın.' : 'Please complete the human verification challenge.');
    }

    const payload = {
      lang: currentLang,
      elapsedSeconds: Math.round((Date.now() - PAGE_LOADED_AT) / 1000),
      website_hp: document.getElementById('website_hp').value,
      turnstileToken,
      fullName,
      email,
      institution,
      role,
      startDate: document.getElementById('startDate').value,
      duration: document.getElementById('duration').value.trim(),
      hoursPerWeek: document.getElementById('hoursPerWeek').value.trim(),
      englishComfort: document.getElementById('englishComfort').value,
      interests: Array.from(form.querySelectorAll('input[name="interests"]:checked')).map((i) => i.value),
      roleDetails,
      skills,
      cvUrl,
      profileLinks: document.getElementById('profileLinks').value.trim(),
      qLabFit,
      qDebugging,
      qOwnership,
      aiDisclosed: document.getElementById('aiDisclosed').value.trim(),
      privacyConsent: true,
      talentPoolConsent: document.getElementById('talentPoolConsent').checked,
    };

    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = currentLang === 'tr' ? 'Gönderiliyor...' : 'Submitting...';

    try {
      // Content-Type: text/plain avoids CORS OPTIONS preflight (which Apps Script cannot answer) while returning readable JSON
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Submission failed.');
      }

      try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
      form.classList.add('hidden');
      successCard.classList.remove('hidden');
      successText.textContent =
        (currentLang === 'tr'
          ? 'Başvuru referans numaranız: '
          : 'Your application reference ID: ') + data.applicationId;
      successCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      showBanner('error', (err && err.message) ? err.message : 'Network error. Your draft is saved — please try again.');
      if (window.turnstile && turnstileWidgetId !== null) {
        try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });

  renderSkills();
  restoreDraft();
  updateRoleBlock();
  updateAllWordCounters();
  initTurnstile();
})();
