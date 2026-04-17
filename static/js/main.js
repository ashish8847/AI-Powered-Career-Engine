// ── Utility ──────────────────────────────────────────────

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 3000);
}

function setLoader(id, show) {
  document.getElementById(id).style.display = show ? 'block' : 'none';
}

function setBtn(id, disabled) {
  const b = document.getElementById(id);
  if (b) b.disabled = disabled;
}

async function postJSON(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return r.json();
}

// ── Navigation ───────────────────────────────────────────

document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('page-' + tab.dataset.page).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// ── File Drop (Analyzer) ─────────────────────────────────

const dropZone = document.getElementById('file-drop-analyzer');
const fileInput = document.getElementById('resume-file');
const fileNameDisplay = document.getElementById('file-name-display');

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => {
  e.preventDefault(); dropZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && file.type === 'application/pdf') {
    fileInput.files = e.dataTransfer.files;
    fileNameDisplay.textContent = file.name;
  } else {
    showToast('Please drop a PDF file', 'error');
  }
});
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) fileNameDisplay.textContent = fileInput.files[0].name;
});

// ── Toggle buttons (tone) ────────────────────────────────

document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.toggle-group').querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ── Chip group (question type) ───────────────────────────

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    chip.closest('.chip-group').querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

// ── Score ring animation ─────────────────────────────────

function animateScore(score) {
  const circle = document.getElementById('score-circle');
  const numEl = document.getElementById('score-num');
  const circumference = 314;
  const offset = circumference - (score / 10) * circumference;
  circle.style.strokeDashoffset = offset;
  let current = 0;
  const step = score / 40;
  const interval = setInterval(() => {
    current = Math.min(current + step, score);
    numEl.textContent = current.toFixed(1);
    if (current >= score) clearInterval(interval);
  }, 25);
}

function animateBar(el, pct) {
  setTimeout(() => el.style.width = pct + '%', 100);
}

// ── 1. RESUME ANALYZER ───────────────────────────────────

document.getElementById('btn-analyze').addEventListener('click', async () => {
  const resumeText = document.getElementById('resume-text-input').value;
  const jd = document.getElementById('jd-analyzer').value;
  const tone = document.querySelector('.toggle-btn.active')?.dataset.tone || 'Friendly Mentor';
  const file = fileInput.files[0];

  if (!resumeText.trim() && !file) {
    showToast('Please upload a PDF or paste resume text', 'error'); return;
  }

  setBtn('btn-analyze', true);
  setLoader('loader-analyzer', true);
  document.getElementById('analyzer-results').style.display = 'none';

  const formData = new FormData();
  if (file) formData.append('resume', file);
  if (resumeText) formData.append('resume_text', resumeText);
  formData.append('job_description', jd);
  formData.append('tone', tone);

  try {
    const res = await fetch('/analyze', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.error) { showToast(data.error, 'error'); return; }

    setLoader('loader-analyzer', false);
    const resultsEl = document.getElementById('analyzer-results');
    resultsEl.style.display = 'block';

    animateScore(data.score || 0);

    const sections = document.getElementById('result-sections');
    sections.innerHTML = '';

    if (data.strengths?.length) {
      sections.innerHTML += buildList('Strengths', data.strengths, 'success');
    }
    if (data.improvements?.length) {
      sections.innerHTML += buildList('Areas to Improve', data.improvements, 'warn');
    }
    if (data.keywords_matched?.length) {
      sections.innerHTML += buildTags('Keywords Matched', data.keywords_matched, 'tag-success');
    }
    if (data.keywords_missing?.length) {
      sections.innerHTML += buildTags('Keywords Missing', data.keywords_missing, 'tag-danger');
    }
    if (data.ats_tips?.length) {
      sections.innerHTML += buildList('ATS Optimization Tips', data.ats_tips, 'accent');
    }
    if (data.final_recommendation) {
      sections.innerHTML += `
        <div class="result-section">
          <h4>Final Recommendation</h4>
          <p style="font-size:13px;color:var(--text2);line-height:1.7;">${data.final_recommendation}</p>
        </div>`;
    }
    showToast('Analysis complete!', 'success');
  } catch (e) {
    showToast('Something went wrong. Check your API key.', 'error');
    setLoader('loader-analyzer', false);
  } finally {
    setBtn('btn-analyze', false);
  }
});

function buildList(title, items, type) {
  const colorMap = { success: 'var(--success)', warn: 'var(--warn)', accent: 'var(--accent3)' };
  const color = colorMap[type] || 'var(--text2)';
  const lis = items.map(i => `<li><span style="color:${color}">→</span> ${i}</li>`).join('');
  return `<div class="result-section"><h4>${title}</h4><ul class="bullet-list" style="list-style:none;padding:0">${lis}</ul></div>`;
}

function buildTags(title, items, tagClass) {
  const tags = items.map(i => `<span class="tag ${tagClass}">${i}</span>`).join('');
  return `<div class="result-section"><h4>${title}</h4><div class="tag-list">${tags}</div></div>`;
}

// ── 2. COVER LETTER ───────────────────────────────────────

document.getElementById('btn-coverletter').addEventListener('click', async () => {
  const resume_text = document.getElementById('cl-resume').value;
  const job_description = document.getElementById('cl-jd').value;
  const tone = document.getElementById('cl-tone').value;

  if (!resume_text || !job_description) {
    showToast('Please fill in both resume and job description', 'error'); return;
  }

  setBtn('btn-coverletter', true);
  setLoader('loader-cl', true);
  document.getElementById('cl-output').style.display = 'none';
  document.getElementById('btn-copy-cl').style.display = 'none';

  try {
    const data = await postJSON('/cover-letter', { resume_text, job_description, tone });
    if (data.error) { showToast(data.error, 'error'); return; }
    setLoader('loader-cl', false);
    const out = document.getElementById('cl-output');
    out.textContent = data.cover_letter;
    out.style.display = 'block';
    document.getElementById('btn-copy-cl').style.display = 'inline-block';
    showToast('Cover letter generated!', 'success');
  } catch (e) {
    showToast('Something went wrong', 'error');
    setLoader('loader-cl', false);
  } finally {
    setBtn('btn-coverletter', false);
  }
});

document.getElementById('btn-copy-cl').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('cl-output').textContent);
  showToast('Copied to clipboard!', 'success');
});

// ── 4. SKILL GAP ──────────────────────────────────────────

document.getElementById('btn-skillgap').addEventListener('click', async () => {
  const resume_text = document.getElementById('sg-resume').value;
  const job_description = document.getElementById('sg-jd').value;

  if (!resume_text || !job_description) {
    showToast('Please fill in both fields', 'error'); return;
  }

  setBtn('btn-skillgap', true);
  setLoader('loader-sg', true);
  document.getElementById('sg-results').style.display = 'none';

  try {
    const data = await postJSON('/skill-gap', { resume_text, job_description });
    if (data.error) { showToast(data.error, 'error'); return; }
    setLoader('loader-sg', false);

    const pct = data.match_percentage || 0;
    document.getElementById('sg-match-pct').textContent = pct + '%';
    animateBar(document.getElementById('sg-match-bar'), pct);

    const grid = document.getElementById('sg-skills-grid');
    grid.innerHTML = `
      <div class="skills-col matched">
        <h4>Matched Skills</h4>
        ${(data.matched_skills || []).map(s => `<span class="tag tag-success" style="display:block;margin-bottom:5px;">${s}</span>`).join('')}
      </div>
      <div class="skills-col missing">
        <h4>Missing Skills</h4>
        ${(data.missing_skills || []).map(s => `<span class="tag tag-danger" style="display:block;margin-bottom:5px;">${s}</span>`).join('')}
      </div>`;

    if (data.recommended_courses?.length || data.career_roadmap?.length) {
      const roadmapEl = document.getElementById('sg-roadmap');
      const steps = data.career_roadmap || data.recommended_courses || [];
      roadmapEl.innerHTML = `<p class="roadmap-title">Career Roadmap</p>` +
        steps.map((s, i) => `
          <div class="roadmap-step">
            <div class="step-num">${i + 1}</div>
            <p>${s}</p>
          </div>`).join('');
    }

    document.getElementById('sg-results').style.display = 'block';
    showToast('Skill gap analysis complete!', 'success');
  } catch (e) {
    showToast('Something went wrong', 'error');
    setLoader('loader-sg', false);
  } finally {
    setBtn('btn-skillgap', false);
  }
});

// ── 5. INTERVIEW PREP ─────────────────────────────────────

document.getElementById('btn-interview').addEventListener('click', async () => {
  const resume_text = document.getElementById('ip-resume').value;
  const job_description = document.getElementById('ip-jd').value;
  const question_type = document.querySelector('#question-type-group .chip.active')?.dataset.type || 'behavioral';

  if (!resume_text) { showToast('Please paste your resume', 'error'); return; }

  setBtn('btn-interview', true);
  setLoader('loader-ip', true);
  document.getElementById('ip-results').innerHTML = '';

  try {
    const data = await postJSON('/interview-prep', { resume_text, job_description, question_type });
    if (data.error) { showToast(data.error, 'error'); return; }
    setLoader('loader-ip', false);

    const questions = data.questions || [];
    const el = document.getElementById('ip-results');
    el.innerHTML = questions.map((q, i) => `
      <div class="interview-card">
        <div class="q-num">Question ${i + 1} · ${question_type}</div>
        <div class="q-text">${q.question}</div>
        <div class="a-framework">${q.answer_framework}</div>
      </div>`).join('');
    showToast('Interview questions ready!', 'success');
  } catch (e) {
    showToast('Something went wrong', 'error');
    setLoader('loader-ip', false);
  } finally {
    setBtn('btn-interview', false);
  }
});

// ── 6. AI REWRITER ────────────────────────────────────────

document.getElementById('btn-rewrite').addEventListener('click', async () => {
  const resume_text = document.getElementById('rw-resume').value;
  const job_description = document.getElementById('rw-jd').value;
  const section = document.getElementById('rw-section').value;

  if (!resume_text) { showToast('Please paste your resume', 'error'); return; }

  setBtn('btn-rewrite', true);
  setLoader('loader-rw', true);
  document.getElementById('rw-output').style.display = 'none';
  document.getElementById('btn-copy-rw').style.display = 'none';

  try {
    const data = await postJSON('/rewrite', { resume_text, job_description, section });
    if (data.error) { showToast(data.error, 'error'); return; }
    setLoader('loader-rw', false);
    const out = document.getElementById('rw-output');
    out.textContent = data.rewritten;
    out.style.display = 'block';
    document.getElementById('btn-copy-rw').style.display = 'inline-block';
    showToast('Section rewritten!', 'success');
  } catch (e) {
    showToast('Something went wrong', 'error');
    setLoader('loader-rw', false);
  } finally {
    setBtn('btn-rewrite', false);
  }
});

document.getElementById('btn-copy-rw').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('rw-output').textContent);
  showToast('Copied to clipboard!', 'success');
});

// ── 7. TONE / SENTIMENT ANALYSIS ─────────────────────────

document.getElementById('btn-sentiment').addEventListener('click', async () => {
  const resume_text = document.getElementById('st-resume').value;
  if (!resume_text) { showToast('Please paste your resume', 'error'); return; }

  setBtn('btn-sentiment', true);
  setLoader('loader-st', true);
  document.getElementById('st-results').style.display = 'none';

  try {
    const data = await postJSON('/sentiment', { resume_text });
    if (data.error) { showToast(data.error, 'error'); return; }
    setLoader('loader-st', false);

    document.getElementById('st-tone-badge').textContent = data.overall_tone || '—';
    const confPct = data.confidence_score || 0;
    animateBar(document.getElementById('st-conf-bar'), confPct);
    document.getElementById('st-conf-pct').textContent = confPct + '%';

    document.getElementById('st-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Action Verb Density</div>
        <div class="stat-val">${data.action_verb_density || '—'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Readability Level</div>
        <div class="stat-val">${data.readability_level || '—'}</div>
      </div>`;

    if (data.tone_suggestions?.length) {
      document.getElementById('st-suggestions').innerHTML =
        `<h4 class="roadmap-title" style="margin-top:16px">Tone Suggestions</h4>` +
        data.tone_suggestions.map(s => `
          <div class="roadmap-step">
            <div class="step-num">→</div>
            <p>${s}</p>
          </div>`).join('');
    }

    document.getElementById('st-results').style.display = 'block';
    showToast('Tone analysis complete!', 'success');
  } catch (e) {
    showToast('Something went wrong', 'error');
    setLoader('loader-st', false);
  } finally {
    setBtn('btn-sentiment', false);
  }
});