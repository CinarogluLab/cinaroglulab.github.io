(function () {
  'use strict';

  const CONFIG = window.JOIN_US_CONFIG || {};
  const DRAFT_KEY = 'cinaroglulab_joinus_draft_v2';
  const PAGE_LOADED_AT = Date.now();
  let currentLang = 'en';
  let turnstileWidgetId = null;

  const COMP_SKILLS = [
    { id: 'Linux / Bash', en: 'Linux / Command Line (Bash)', tr: 'Linux / Komut Satırı (Bash)' },
    { id: 'Python', en: 'Python & Scientific Libraries (NumPy/Pandas)', tr: 'Python ve Bilimsel Kütüphaneler (NumPy/Pandas)' },
    { id: 'MD Simulations', en: 'Molecular Dynamics (GROMACS / AMBER / OpenMM)', tr: 'Moleküler Dinamik (GROMACS / AMBER / OpenMM)' },
    { id: 'Docking / CADD', en: 'Molecular Docking / Cheminformatics (Vina / RDKit)', tr: 'Moleküler Docking / Kemoinformatik (Vina / RDKit)' },
    { id: 'Stat-Mech / Thermo', en: 'Physical Chemistry / Statistical Thermodynamics', tr: 'Fizikokimya / İstatistiksel Termodinamik' },
    { id: 'Git / Open-Source', en: 'Git / GitHub & Software Engineering', tr: 'Git / GitHub ve Yazılım Geliştirme' },
  ];

  const EXP_SKILLS = [
    { id: 'Pipetting & Buffers', en: 'Micropipetting, Dilutions & Buffer Preparation', tr: 'Mikropipetleme, Seyreltme ve Tampon Hazırlama' },
    { id: 'Cell Culture & Aseptic', en: 'Mammalian Cell Culture & Aseptic Technique', tr: 'Memeli Hücre Kültürü ve Aseptik Teknik' },
    { id: 'PCR / qRT-PCR / Cloning', en: 'PCR / qRT-PCR, RNA Extraction & Molecular Cloning', tr: 'PCR / qRT-PCR, RNA İzolasyonu ve Moleküler Klonlama' },
    { id: 'Western Blot / Protein', en: 'Western Blotting & Protein Quantification Assays', tr: 'Western Blot ve Protein Analizleri' },
    { id: 'Viability / Cytotoxicity', en: 'Viability & Cytotoxicity Assays (MTT, WST-1, Clonogenic)', tr: 'Canlılık ve Sitotoksisite Deneyleri (MTT, WST-1, Klonojenik)' },
    { id: 'Microscopy / Stats', en: 'Microscopy / Flow Cytometry & Data Analysis (Prism / R)', tr: 'Mikroskopi / Akış Sitometrisi ve Veri Analizi (Prism / R)' },
  ];

  const PROMPTS = {
    computational: {
      en: {
        q1: 'Q1. Pick one paper or open-source tool from Çınaroğlu Lab (e.g., LigMint, VinaVerse, Vina-ACO, waterEntropy, CodeEntropy, or our MD/water thermodynamics work). What specific question caught your eye, and what would you test or improve next?',
        h1: 'Target: 60–150 words (max 180)',
        q2: 'Q2. Describe a script, simulation, or coursework analysis that broke or gave unexpected results. What evidence helped you diagnose the root cause, what did you change, and what happened?',
        h2: 'Coursework & honest uncertainty welcome',
        q3: 'Q3. Describe one project, coursework exercise, or independent coding/analysis activity you are proud of. What did YOU personally build, and how did you verify the result was trustworthy?',
        h3: 'Mention tests, controls, or reproducibility',
      },
      tr: {
        q1: 'S1. Çınaroğlu Lab\'ın bir makalesini veya açık kaynak aracını seçin (örn. LigMint, VinaVerse, Vina-ACO, waterEntropy, CodeEntropy veya MD/su termodinamiği çalışmalarımız). Hangi somut soru ilginizi çekti ve sırada neyi test etmek veya geliştirmek isterdiniz?',
        h1: 'Hedef: 60–150 kelime (üst sınır 180)',
        q2: 'S2. Bozulan veya beklenmedik sonuç veren bir kod, simülasyon ya da ders analizini anlatın. Kök nedeni hangi kanıtla buldunuz, neyi değiştirdiniz ve sonuç ne oldu?',
        h2: 'Ders projeleri ve dürüst belirsizlikler kabul edilir',
        q3: 'S3. Gurur duyduğunuz bir projeyi, ders çalışmasını veya bağımsız kodlama/analiz uğraşınızı anlatın. SİZ kişisel olarak neyi geliştirdiniz ve sonucun güvenilirliğini nasıl doğruladınız?',
        h3: 'Testler, kontroller veya tekrarlanabilirlikten bahsedin',
      },
    },
    experimental: {
      en: {
        q1: 'Q1. Pick a theme in oncology, molecular biology, or translational therapeutic discovery (Asst. Prof. M. Ceren Yılmaz Çınaroğlu\'s focus). What biological question excites you, and what key experimental readout & control would you use to test it?',
        h1: 'Name a concrete readout & control (60–150 words)',
        q2: 'Q2. Describe an experiment, assay, or lab practical that failed (e.g., failed PCR, high background, inconsistent viability curve, or contamination). What controls did you check, what single variable did you change, and how did you confirm the fix?',
        h2: 'Undergraduate lab practicals are completely welcome',
        q3: 'Q3. Describe an experimental result or lab practical you produced. What did YOU personally execute, how were biological/technical replicates handled, and how could someone else reproduce it from your notes?',
        h3: 'Highlight controls, replicates & documentation',
      },
      tr: {
        q1: 'S1. Onkoloji, moleküler biyoloji veya translasyonel tedavi keşfi alanında (Dr. Öğr. Üyesi M. Ceren Yılmaz Çınaroğlu\'nun çalışma alanı) ilginizi çeken bir soru seçin. Bunu test etmek için hangi temel deneysel ölçümü (readout) ve kontrolü kullanırdınız?',
        h1: 'Somut bir ölçüm ve kontrol belirtin (60–150 kelime)',
        q2: 'S2. Başarısız olan bir deney, analiz veya ders laboratuvarı uygulamasını anlatın (örn. çalışmayan PCR, tutarsız canlılık eğrisi veya kontaminasyon). Hangi kontrolleri incelediniz, hangi değişkeni değiştirdiniz ve çözümü nasıl doğruladınız?',
        h2: 'Lisans laboratuvar uygulamaları tamamen kabul edilir',
        q3: 'S3. Ürettiğiniz bir deneysel sonucu veya laboratuvar çalışmasını anlatın. SİZ kişisel olarak neyi uyguladınız, biyolojik/teknik tekrarlar nasıl kurgulandı ve başka biri notlarınızdan bunu nasıl tekrarlayabilir?',
        h3: 'Kontroller, tekrarlar ve kayıt düzenine değinin',
      },
    },
    joint: {
      en: {
        q1: 'Q1. Propose one question connecting computational drug discovery (e.g., docking/MD/water thermodynamics) with experimental oncology or molecular biology validation. What would you predict in silico, and what wet-lab readout & control would test it?',
        h1: 'Connect in-silico prediction with wet-lab validation',
        q2: 'Q2. Describe a computational analysis OR wet-lab experiment that failed. What evidence/controls distinguished possible causes, what did you change, and what was the outcome?',
        h2: 'Coursework projects or lab practicals welcome',
        q3: 'Q3. Describe one project (computational, experimental, or both) you are proud of. What did YOU personally contribute, and how did you make the findings reproducible and trustworthy?',
        h3: 'Highlight controls, replicates, or code verification',
      },
      tr: {
        q1: 'S1. Hesaplamalı ilaç keşfini (docking/MD/su termodinamiği) deneysel onkoloji veya moleküler biyoloji doğrulamasıyla birleştiren bir soru önerin. In silico neyi öngörür, bunu hangi ıslak laboratuvar ölçümü ve kontrolüyle test ederdiniz?',
        h1: 'In-silico öngörü ile deneysel doğrulamayı bağlayın',
        q2: 'S2. Başarısız olan bir hesaplamalı analizi VEYA ıslak laboratuvar deneyini anlatın. Olası nedenleri hangi kanıt/kontrollerle ayırt ettiniz, neyi değiştirdiniz ve sonuç ne oldu?',
        h2: 'Ders projeleri veya laboratuvar uygulamaları kabul edilir',
        q3: 'S3. Gurur duyduğunuz bir çalışmayı (hesaplamalı, deneysel veya karma) anlatın. SİZ kişisel olarak nasıl katkı sağladınız ve bulguların tekrarlanabilirliğini/güvenilirliğini nasıl sağladınız?',
        h3: 'Kontroller, tekrarlar veya kod doğrulamasına değinin',
      },
    },
  };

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

  function getSelectedTrack() {
    const el = form.querySelector('input[name="track"]:checked');
    return el ? el.value : '';
  }

  function renderSkillGroup(containerId, list, prefix) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    for (const sk of list) {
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
        inp.name = prefix + sk.id;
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

  function updateTrackUI() {
    const track = getSelectedTrack() || 'computational';
    const hasExplicitTrack = Boolean(getSelectedTrack());

    document.querySelectorAll('#trackGrid .role-card').forEach((card) => {
      const radio = card.querySelector('input[type="radio"]');
      card.classList.toggle('selected', Boolean(radio && radio.checked));
    });

    const showComp = !hasExplicitTrack || track === 'computational' || track === 'joint';
    const showExp = track === 'experimental' || track === 'joint';

    document.getElementById('compSkillsBlock').classList.toggle('hidden', !showComp);
    document.getElementById('expSkillsBlock').classList.toggle('hidden', !showExp);
    document.getElementById('wetLabPanel').classList.toggle('hidden', !showExp);
    document.getElementById('jointStrengthWrap').classList.toggle('hidden', track !== 'joint');

    // Filter research interests subtly to keep the list relevant (show all if no track picked yet or if Joint)
    document.querySelectorAll('#interestsGrid [data-interest-track]').forEach((item) => {
      const itemTrack = item.dataset.interestTrack;
      const visible =
        !hasExplicitTrack ||
        track === 'joint' ||
        itemTrack === track;
      item.classList.toggle('hidden', !visible);
    });

    // Update adaptive Q1/Q2/Q3 prompt texts
    const p = (PROMPTS[track] || PROMPTS.computational)[currentLang];
    document.getElementById('label-qLabFit').textContent = p.q1;
    document.getElementById('hint-qLabFit').textContent = p.h1;
    document.getElementById('label-qDebugging').textContent = p.q2;
    document.getElementById('hint-qDebugging').textContent = p.h2;
    document.getElementById('label-qOwnership').textContent = p.q3;
    document.getElementById('hint-qOwnership').textContent = p.h3;
  }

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
    updateTrackUI();
    updateAllWordCounters();
  }

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.setLang);
      saveDraft();
    });
  });

  form.querySelectorAll('input[name="track"]').forEach((r) => {
    r.addEventListener('change', () => {
      updateTrackUI();
      saveDraft();
    });
  });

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

  // Draft auto-save (preserves all answers even if candidate switches track)
  function collectDraft() {
    const fields = {};
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      if (!el.id || el.id === 'website_hp' || el.type === 'checkbox' || el.type === 'radio') return;
      fields[el.id] = el.value;
    });
    const roleEl = form.querySelector('input[name="role"]:checked');
    const interests = Array.from(form.querySelectorAll('input[name="interests"]:checked')).map((i) => i.value);
    const skills = {};
    for (const sk of COMP_SKILLS) {
      const c = form.querySelector('input[name="cskill_' + sk.id + '"]:checked');
      skills['c:' + sk.id] = c ? c.value : '0';
    }
    for (const sk of EXP_SKILLS) {
      const c = form.querySelector('input[name="eskill_' + sk.id + '"]:checked');
      skills['e:' + sk.id] = c ? c.value : '0';
    }
    return {
      lang: currentLang,
      track: getSelectedTrack(),
      role: roleEl ? roleEl.value : '',
      interests,
      skills,
      fields,
      talentPoolConsent: document.getElementById('talentPoolConsent').checked,
    };
  }

  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(collectDraft())); } catch (_) {}
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.lang) applyLanguage(d.lang);
      if (d.track) {
        const tr = form.querySelector('input[name="track"][value="' + d.track + '"]');
        if (tr) tr.checked = true;
      }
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
        for (const sk of COMP_SKILLS) {
          const v = d.skills['c:' + sk.id];
          if (v !== undefined) {
            const r = form.querySelector('input[name="cskill_' + sk.id + '"][value="' + v + '"]');
            if (r) r.checked = true;
          }
        }
        for (const sk of EXP_SKILLS) {
          const v = d.skills['e:' + sk.id];
          if (v !== undefined) {
            const r = form.querySelector('input[name="eskill_' + sk.id + '"][value="' + v + '"]');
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
      if (d.talentPoolConsent) document.getElementById('talentPoolConsent').checked = true;
      updateTrackUI();
      updateRoleBlock();
      updateAllWordCounters();
    } catch (_) {}
  }

  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);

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

  form.addEventListener('submit', async (evt) => {
    evt.preventDefault();
    hideBanner();

    const endpoint = (CONFIG.appsScriptUrl || '').trim();
    if (!endpoint || endpoint.includes('REPLACE_WITH_YOUR')) {
      return showBanner('warn', 'Form backend URL is not configured yet in config.js.');
    }

    const track = getSelectedTrack();
    if (!track) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen bir araştırma hattı / yürütücü seçin.' : 'Please select a research track / PI.');
    }

    const roleEl = form.querySelector('input[name="role"]:checked');
    if (!roleEl) {
      return showBanner('error', currentLang === 'tr' ? 'Lütfen başvurduğunuz pozisyonu seçin.' : 'Please select the academic position you are applying for.');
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

    // Submit ONLY skills relevant to the chosen track (unshown skills stay unassessed)
    const skills = {};
    if (track === 'computational' || track === 'joint') {
      for (const sk of COMP_SKILLS) {
        const checked = form.querySelector('input[name="cskill_' + sk.id + '"]:checked');
        skills[sk.id] = checked ? Number(checked.value) : 0;
      }
    }
    if (track === 'experimental' || track === 'joint') {
      for (const sk of EXP_SKILLS) {
        const checked = form.querySelector('input[name="eskill_' + sk.id + '"]:checked');
        skills[sk.id] = checked ? Number(checked.value) : 0;
      }
    }

    const wetLab = {};
    if (track === 'experimental' || track === 'joint') {
      document.querySelectorAll('[data-wet-key]').forEach((el) => {
        const v = el.value.trim();
        if (v) wetLab[el.dataset.wetKey] = v;
      });
    }

    // Submit only visible checked research interests
    const interests = Array.from(form.querySelectorAll('#interestsGrid label:not(.hidden) input[name="interests"]:checked')).map((i) => i.value);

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
      track,
      fullName,
      email,
      institution,
      role,
      startDate: document.getElementById('startDate').value,
      duration: document.getElementById('duration').value.trim(),
      hoursPerWeek: document.getElementById('hoursPerWeek').value.trim(),
      englishComfort: document.getElementById('englishComfort').value,
      interests,
      roleDetails,
      skills,
      wetLab,
      jointStrength: track === 'joint' ? document.getElementById('jointStrength').value : '',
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
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Submission failed.');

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

  renderSkillGroup('compSkillsMatrix', COMP_SKILLS, 'cskill_');
  renderSkillGroup('expSkillsMatrix', EXP_SKILLS, 'eskill_');
  restoreDraft();
  updateTrackUI();
  updateRoleBlock();
  updateAllWordCounters();
  initTurnstile();
})();
