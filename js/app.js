/* ==========================================================================
   מערכת בדיקת זיקות — לוגיקת אפליקציה (גרסה 4.0)
   בהתאמה למסך המקור: פרמטרים, טוגלי תקין/לקוי, עמודות מקוריות
   ========================================================================== */
'use strict';

(() => {
  /* ---------------- נתוני הדגמה (מחוף מסך SAP) ---------------- */
  const DEMO_ROWS = [
    // משלוח 8
    { group: 'משלוח 8',  sap: '7213910', suit: '7213910', km: '01', list: '9001', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בדיקת מומחה',     uploadDate: '0090', execTime: '23/12/2026 17:07', checkStatus: 'ok',   approval: 'בהן' },
    { group: 'משלוח 8',  sap: '7213910', suit: '7213910', km: '01', list: '9002', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בדיקת מסלקים',     uploadDate: '0130', execTime: '23/12/2026 17:07', checkStatus: 'ok',   approval: 'בהן' },
    { group: 'משלוח 8',  sap: '7213910', suit: '7213910', km: '01', list: '9003', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בדיקת מומחה',     uploadDate: '0090', execTime: '23/12/2026 17:07', checkStatus: 'err',  approval: 'נדרש אישור' },
    { group: 'משלוח 8',  sap: '7213910', suit: '7213910', km: '01', list: '9004', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בקרת טמפרטורה',   uploadDate: '0110', execTime: '23/12/2026 17:07', checkStatus: 'warn', approval: 'בהן' },
    // משלוח 10
    { group: 'משלוח 10', sap: '7213910', suit: '7213910', km: '02', list: '9005', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בדיקת מומחה',     uploadDate: '0090', execTime: '24/12/2026 17:08', checkStatus: 'ok',   approval: 'בהן' },
    { group: 'משלוח 10', sap: '7213910', suit: '7213910', km: '02', list: '9006', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'בדיקת מסלקים',     uploadDate: '0130', execTime: '24/12/2026 17:08', checkStatus: 'ok',   approval: 'בהן' },
    // יום
    { group: 'יום', sap: '7213910', suit: '7213910', km: '03', list: '9007', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'אומת בקרה יומית', uploadDate: '0070', execTime: '23/12/2026 17:08', checkStatus: 'ok',   approval: 'בהן' },
    { group: 'יום', sap: '7213910', suit: '7213910', km: '03', list: '9008', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'אומת בקרה יומית', uploadDate: '0080', execTime: '23/12/2026 17:08', checkStatus: 'err',  approval: 'נדרש אישור' },
    { group: 'יום', sap: '7213910', suit: '7213910', km: '03', list: '9009', link: '2117069', desc: 'זיק 18.5 מגרשים בינים', note: 'אומת בקרה יומית', uploadDate: '0060', execTime: '23/12/2026 17:08', checkStatus: 'warn', approval: 'בהן' },
  ];

  const STATUS_META = {
    ok:   { label: 'תקין',  icon: 'status-icon--ok',   svg: '<path d="M20 6 9 17l-5-5"/>' },
    warn: { label: 'ממתין', icon: 'status-icon--warn', svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
    err:  { label: 'שגיאה', icon: 'status-icon--err',  svg: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>' },
  };

  const APPROVAL_META = {
    'בהן':        { cls: 'badge--ok' },
    'נדרש אישור': { cls: 'badge--warn' },
  };

  /* צבעי מבטא לסדרת הקבוצות */
  const GROUP_ACCENTS = ['#38bdf8', '#2dd4bf', '#fbbf24', '#fb923c', '#34d399'];

  const GROUP_ICONS = {
    truck: '<path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    box: '<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>',
  };

  function groupIconFor(name) {
    if (name.includes('משלוח')) return GROUP_ICONS.truck;
    if (name.includes('יום')) return GROUP_ICONS.calendar;
    return GROUP_ICONS.box;
  }

  /* ---------------- הפניות לאלמנטים ---------------- */
  const $ = (sel) => document.querySelector(sel);

  const searchForm     = $('#searchForm');
  const suitInput      = $('#suitNumber');
  const kmSelect       = $('#kmSelect');
  const linkInput      = $('#linkNumber');
  const dateInput      = $('#productionDate');
  const descInput      = $('#linkDesc');
  const listInput      = $('#listNumber');
  const formError      = $('#formError');
  const loadingState   = $('#loadingState');
  const emptyState     = $('#emptyState');
  const resultsContainer = $('#resultsContainer');
  const resultsNote    = $('#resultsNote');
  const filterInput    = $('#filterInput');
  const exportBtn      = $('#exportBtn');
  const expandAllBtn   = $('#expandAllBtn');
  const clockText      = $('#clockText');
  const navBadge       = $('#navBadge');
  const toastRegion    = $('#toastRegion');
  const themeToggle    = $('#themeToggle');
  const filterOkBtn    = $('#filterOkBtn');
  const filterBadBtn   = $('#filterBadBtn');

  const statEls = {
    total: $('#statTotal'),
    ok:    $('#statOk'),
    warn:  $('#statWarn'),
    err:   $('#statErr'),
  };

  const subEls = {
    total: $('#statTotalSub'),
    ok:    $('#statOkSub'),
    warn:  $('#statWarnSub'),
    err:   $('#statErrSub'),
  };

  let allRows = [];          // תוצאות החיפוש האחרון (צד שרת)
  let statusFilter = 'all';  // 'all' | 'ok' | 'bad' — טוגלי תקין/לקוי
  let allExpanded = true;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     ערכת נושא — כהה/בהירה עם שמירה מקומית
     ========================================================================== */
  const THEME_KEY = 'zrikot-theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* אחסון חסום — לא קריטי */ }
    const nextLabel = theme === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה';
    themeToggle.setAttribute('aria-label', nextLabel);
    themeToggle.title = nextLabel;
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  /* ==========================================================================
     דגלי שפה — סימון השפה הפעילה + משוב
     ========================================================================== */
  document.querySelectorAll('.flag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      if (lang === 'he') {
        showToast('הממשק כבר מוצג בעברית.', 'info');
        return;
      }
      showToast('ממשק רב-לשוני יופעל בגרסה הבאה.', 'info');
    });
  });

  /* ==========================================================================
     שעון חי
     ========================================================================== */
  function updateClock() {
    const now = new Date();
    const datePart = now.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timePart = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    clockText.textContent = `${datePart} · ${timePart}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ==========================================================================
     התראות (Toast)
     ========================================================================== */
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    toastRegion.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('is-leaving');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, 3400);
  }

  /* ==========================================================================
     עזרים לשון ומספרים
     ========================================================================== */
  function plural(count, singular, pluralForm) {
    return count === 1 ? singular : `${count} ${pluralForm}`;
  }

  function animateValue(el, target) {
    const start = parseInt(el.textContent, 10) || 0;
    if (start === target || reducedMotion) {
      el.textContent = target;
      return;
    }
    const duration = 650;
    const t0 = performance.now();
    function step(t) {
      const p = Math.min((t - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (target - start) * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value);
    return div.innerHTML;
  }

  /* ==========================================================================
     ולידציית טופס
     ========================================================================== */
  function validateNumericField(input, label) {
    const value = input.value.trim();
    if (value && !/^\d{4,10}$/.test(value)) {
      formError.textContent = `${label} חייב להכיל ספרות בלבד (4–10 ספרות).`;
      formError.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    input.removeAttribute('aria-invalid');
    return true;
  }

  function validateForm() {
    const okLink = validateNumericField(linkInput, 'מספר זיק');
    const okList = validateNumericField(listInput, 'מספר רשימה');

    if (!okLink || !okList) return false;

    formError.hidden = true;
    return true;
  }

  /* ==========================================================================
     טוגלים — סינון תקין / לקוי (בלעדיים זה לזה)
     ========================================================================== */
  function setStatusFilter(next) {
    statusFilter = statusFilter === next ? 'all' : next;
    filterOkBtn.setAttribute('aria-pressed', String(statusFilter === 'ok'));
    filterBadBtn.setAttribute('aria-pressed', String(statusFilter === 'bad'));
    applyFilter();
  }

  filterOkBtn.addEventListener('click', () => setStatusFilter('ok'));
  filterBadBtn.addEventListener('click', () => setStatusFilter('bad'));

  function statusPasses(status) {
    if (statusFilter === 'ok') return status === 'ok';
    if (statusFilter === 'bad') return status !== 'ok';
    return true;
  }

  /* ==========================================================================
     בניית שורה לטבלה — עמודות בהתאמה למסך המקור
     ========================================================================== */
  function buildRow(row) {
    const status = STATUS_META[row.checkStatus] || STATUS_META.warn;
    const approval = APPROVAL_META[row.approval] || { cls: 'badge--warn' };

    const tr = document.createElement('tr');
    tr.className = 'row-in';
    tr.dataset.status = row.checkStatus;
    tr.dataset.searchText = `${row.sap} ${row.link} ${row.desc} ${row.note}`.toLowerCase();
    tr.innerHTML = `
      <td class="cell-mono cell-sap">${escapeHtml(row.sap)}</td>
      <td class="cell-mono">${escapeHtml(row.link)}</td>
      <td>${escapeHtml(row.note)}</td>
      <td>
        <span class="status-icon ${status.icon}" role="img" aria-label="בעצב — סטטוס בדיקה: ${status.label}" title="${status.label}">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${status.svg}</svg>
        </span>
      </td>
      <td><span class="badge ${approval.cls}">${escapeHtml(row.approval)}</span></td>
      <td>${escapeHtml(row.desc)}</td>
      <td class="cell-mono">${escapeHtml(row.execTime)}</td>
      <td class="cell-mono">${escapeHtml(row.uploadDate)}</td>
    `;
    return tr;
  }

  /* ==========================================================================
     רינדור קבוצות תוצאה
     ========================================================================== */
  function renderResults(rows) {
    resultsContainer.innerHTML = '';

    if (rows.length === 0) {
      resultsContainer.hidden = true;
      emptyState.hidden = false;
      resultsNote.textContent = 'לא נמצאו רשומות התואמות את הקריטריונים.';
      updateStats([]);
      return;
    }

    emptyState.hidden = true;
    resultsContainer.hidden = false;

    // קיבוץ לפי כותרת קבוצה בשימור סדר ההופעה
    const groups = new Map();
    rows.forEach((row) => {
      if (!groups.has(row.group)) groups.set(row.group, []);
      groups.get(row.group).push(row);
    });

    let groupIndex = 0;

    groups.forEach((groupRows, groupName) => {
      const accent = GROUP_ACCENTS[groupIndex % GROUP_ACCENTS.length];
      const errorCount = groupRows.filter((r) => r.checkStatus === 'err').length;

      const section = document.createElement('section');
      section.className = 'group fade-in';
      section.dataset.collapsed = String(!allExpanded);
      section.style.setProperty('--group-accent', accent);
      section.style.animationDelay = `${Math.min(groupIndex * 80, 400)}ms`;

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'group__header';
      header.setAttribute('aria-expanded', String(allExpanded));
      header.innerHTML = `
        <span class="group__title">
          <svg class="group__chevron" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          <span class="group__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${groupIconFor(groupName)}</svg>
          </span>
          ${escapeHtml(groupName)}
        </span>
        <span class="group__meta">
          <span class="badge badge--ok">${plural(groupRows.length, 'רשומה', 'רשומות')}</span>
          ${errorCount > 0 ? `<span class="badge badge--err">${plural(errorCount, 'שגיאה', 'שגיאות')}</span>` : ''}
        </span>
      `;

      const body = document.createElement('div');
      body.className = 'group__body';

      const bodyInner = document.createElement('div');
      bodyInner.className = 'group__body-inner';

      const tableWrap = document.createElement('div');
      tableWrap.className = 'table-wrap';

      const table = document.createElement('table');
      table.className = 'data-table';
      table.innerHTML = `
        <thead>
          <tr>
            <th scope="col">מספר SAP</th>
            <th scope="col">זיק SAP</th>
            <th scope="col">תיאור ההעלאה</th>
            <th scope="col">בעצב</th>
            <th scope="col">סטטוס בדיקה והנחה</th>
            <th scope="col">פריט / תיאור</th>
            <th scope="col">זמן ביצוע בדיקה והנחה</th>
            <th scope="col">עדכון אחרון</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;

      const tbody = table.querySelector('tbody');
      groupRows.forEach((row, ri) => {
        const tr = buildRow(row);
        tr.style.animationDelay = `${Math.min(ri * 40, 320)}ms`;
        tbody.appendChild(tr);
      });

      tableWrap.appendChild(table);
      bodyInner.appendChild(tableWrap);
      body.appendChild(bodyInner);
      section.appendChild(header);
      section.appendChild(body);
      resultsContainer.appendChild(section);

      // כינוס/פרישה בלחיצה
      header.addEventListener('click', () => {
        const collapsed = section.dataset.collapsed === 'true';
        section.dataset.collapsed = String(!collapsed);
        header.setAttribute('aria-expanded', String(collapsed));
      });

      groupIndex += 1;
    });

    resultsNote.textContent = `נמצאו ${plural(rows.length, 'רשומה', 'רשומות')} ב-${plural(groups.size, 'קבוצה', 'קבוצות')}.`;
    updateStats(rows);
    applyFilter(); // החילת טוגל/סינון קיים על התוצאות החדשות
  }

  /* ==========================================================================
     עדכון סטטיסטיקות + תתי־כותרות אחוזים + תג ניווט
     ========================================================================== */
  function updateStats(rows) {
    const total = rows.length;
    const okCount   = rows.filter((r) => r.checkStatus === 'ok').length;
    const warnCount = rows.filter((r) => r.checkStatus === 'warn').length;
    const errCount  = rows.filter((r) => r.checkStatus === 'err').length;

    animateValue(statEls.total, total);
    animateValue(statEls.ok, okCount);
    animateValue(statEls.warn, warnCount);
    animateValue(statEls.err, errCount);

    if (total > 0) {
      const pct = (n) => `${Math.round((n / total) * 100)}% מהרשומות`;
      subEls.total.textContent = 'בתוצאה הנוכחית';
      subEls.ok.textContent = pct(okCount);
      subEls.warn.textContent = pct(warnCount);
      subEls.err.textContent = pct(errCount);

      navBadge.hidden = false;
      navBadge.textContent = total;
    } else {
      subEls.total.textContent = '—';
      subEls.ok.textContent = '—';
      subEls.warn.textContent = '—';
      subEls.err.textContent = '—';
      navBadge.hidden = true;
    }
  }

  /* ==========================================================================
     סינון חי — משלב טוגל סטטוס + שאילתת טקסט
     ========================================================================== */
  function applyFilter() {
    const query = filterInput.value.trim().toLowerCase();
    let visibleCount = 0;

    resultsContainer.querySelectorAll('.group').forEach((group) => {
      let groupVisible = 0;
      group.querySelectorAll('tbody tr').forEach((tr) => {
        const matchStatus = statusPasses(tr.dataset.status);
        const matchQuery = !query || tr.dataset.searchText.includes(query);
        const visible = matchStatus && matchQuery;
        tr.hidden = !visible;
        if (visible) groupVisible += 1;
      });
      group.hidden = groupVisible === 0;
      visibleCount += groupVisible;
    });

    emptyState.hidden = visibleCount !== 0 || resultsContainer.hidden;

    if (query || statusFilter !== 'all') {
      const filterLabel = statusFilter === 'ok' ? 'תקין' : statusFilter === 'bad' ? 'לקוי' : null;
      const parts = [`${plural(visibleCount, 'רשומה', 'רשומות')} מוצגות`];
      if (filterLabel) parts.push(`סינון: ${filterLabel}`);
      if (query) parts.push(`חיפוש: "${filterInput.value.trim()}"`);
      resultsNote.textContent = `${parts.join(' · ')}.`;
    } else {
      resultsNote.textContent = `נמצאו ${plural(allRows.length, 'רשומה', 'רשומות')}.`;
    }
  }

  /* ==========================================================================
     ייצוא CSV (עם BOM לעברית תקינה ב-Excel) — מייצא את השורות הגלויות
     ========================================================================== */
  function exportCsv() {
    const query = filterInput.value.trim().toLowerCase();
    const visibleRows = allRows.filter((row) => {
      if (!statusPasses(row.checkStatus)) return false;
      return !query || `${row.sap} ${row.link} ${row.desc} ${row.note}`.toLowerCase().includes(query);
    });

    if (visibleRows.length === 0) {
      showToast('אין נתונים לייצוא.', 'error');
      return;
    }

    const headers = ['מספר SAP', 'זיק SAP', 'תיאור ההעלאה', 'בעצב', 'סטטוס בדיקה והנחה', 'פריט / תיאור', 'זמן ביצוע בדיקה והנחה', 'עדכון אחרון'];
    const lines = [headers.join(',')];

    visibleRows.forEach((row) => {
      const cells = [row.sap, row.link, row.note,
        (STATUS_META[row.checkStatus] || {}).label || '', row.approval, row.desc, row.execTime, row.uploadDate];
      lines.push(cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','));
    });

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `בדיקת-זיקות-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast(`יוצאו ${plural(visibleRows.length, 'רשומה', 'רשומות')} בהצלחה.`, 'success');
  }

  /* ==========================================================================
     הרחבה / כיווץ הכול
     ========================================================================== */
  function toggleExpandAll() {
    allExpanded = !allExpanded;
    resultsContainer.querySelectorAll('.group').forEach((group) => {
      group.dataset.collapsed = String(!allExpanded);
      const header = group.querySelector('.group__header');
      if (header) header.setAttribute('aria-expanded', String(allExpanded));
    });
  }

  /* ==========================================================================
     טיפול בשליחת חיפוש — פרמטרים כבצד "שרת"
     ========================================================================== */
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateForm()) {
      showToast('נא תקן את שדות החיפוש המסומנים.', 'error');
      return;
    }

    resultsContainer.hidden = true;
    emptyState.hidden = true;
    loadingState.hidden = false;
    resultsNote.textContent = '';

    setTimeout(() => {
      loadingState.hidden = true;

      const suit = suitInput.value.trim();
      const km = kmSelect.value;
      const link = linkInput.value.trim();
      const desc = descInput.value.trim().toLowerCase();
      const list = listInput.value.trim();

      allRows = DEMO_ROWS.filter((row) => {
        if (suit && row.suit !== suit) return false;
        if (km && row.km !== km) return false;
        if (link && row.link !== link) return false;
        if (list && row.list !== list) return false;
        if (desc && !(`${row.desc} ${row.note}`.toLowerCase().includes(desc))) return false;
        return true;
      });

      renderResults(allRows);
      filterInput.value = '';

      if (allRows.length > 0) {
        showToast(`נמצאו ${plural(allRows.length, 'רשומה', 'רשומות')}.`, 'success');
      } else {
        showToast('לא נמצאו תוצאות לחיפוש זה.', 'info');
      }
    }, 700);
  });

  /* ==========================================================================
     ניקוי טופס — כולל איפוס טוגלים
     ========================================================================== */
  searchForm.addEventListener('reset', () => {
    formError.hidden = true;
    linkInput.removeAttribute('aria-invalid');
    listInput.removeAttribute('aria-invalid');

    statusFilter = 'all';
    filterOkBtn.setAttribute('aria-pressed', 'false');
    filterBadBtn.setAttribute('aria-pressed', 'false');

    allRows = [];
    resultsContainer.hidden = true;
    emptyState.hidden = true;
    loadingState.hidden = true;
    filterInput.value = '';
    resultsNote.textContent = 'הרץ חיפוש כדי להציג תוצאות.';
    updateStats([]);
  });

  /* ==========================================================================
     מאזינים כלליים
     ========================================================================== */
  filterInput.addEventListener('input', applyFilter);
  exportBtn.addEventListener('click', exportCsv);
  expandAllBtn.addEventListener('click', toggleExpandAll);

  filterInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') event.preventDefault();
  });

  /* ==========================================================================
     מצב הדגמה (#demo בכתובת) — ריצה אוטומטית של חיפוש
     נבדק גם בגלילת hash בלי רענון דף
     ========================================================================== */
  function runDemoSearch() {
    linkInput.value = '2117069';
    searchForm.requestSubmit();
  }

  if (window.location.hash === '#demo') {
    runDemoSearch();
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#demo') runDemoSearch();
  });
})();
