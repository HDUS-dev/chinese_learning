/**
 * HSK Master - Main App Logic
 * Fetches full HSK dataset from GitHub CDN
 */

// ============================================================
// STATE
// ============================================================
const STATE = {
  allWords: [],        // Full HSK dataset
  filteredWords: [],   // Current filtered list
  currentPage: 1,
  pageSize: 48,
  currentLevel: 'all',
  currentPos: 'all',
  currentTopic: 'all',
  currentSort: 'level',
  searchQuery: '',
  viewMode: 'grid',   // grid | list

  // Flashcard state
  fc: {
    deck: [], idx: 0, flipped: false,
    results: { easy: 0, ok: 0, hard: 0 },
    hardCards: []
  },

  // Quiz state
  quiz: {
    questions: [], idx: 0, correct: 0, wrong: 0,
    type: 'meaning', level: 'all', count: 20,
    timeSec: 15, timer: null, startTime: 0,
    wrongList: [], timerActive: false, answered: false
  },

  // Progress (saved in localStorage)
  progress: {
    knownWords: {},   // { wordId: 'easy'|'ok'|'hard' }
    seenWords: {},    // { wordId: true }
    quizHistory: [],  // [{date, score, total, type}]
    streak: 0,
    lastStudyDate: ''
  }
};

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  loadProgress();
  updateStreak();
  setupNavigation();
  setupSidebarToggle();
  await loadHSKData();
  renderDashboard();
  renderGrammar();
  setupVocabControls();
  setupSearchPage();
});

// ============================================================
// NAVIGATION
// ============================================================
function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      navigateTo(page);
    });
  });
}

function navigateTo(page) {
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const navEl = document.querySelector(`[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  // Lazy render
  if (page === 'vocabulary') renderVocabulary();
  if (page === 'progress') renderProgress();

  // Close sidebar on mobile
  if (window.innerWidth < 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
}

function setupSidebarToggle() {
  const btn = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  btn.addEventListener('click', () => sidebar.classList.toggle('open'));
}

// ============================================================
// DATA LOADING
// ============================================================
async function loadHSKData() {
  const CACHE_KEY = 'hsk_data_v2';
  const cached = localStorage.getItem(CACHE_KEY);

  if (cached) {
    try {
      STATE.allWords = JSON.parse(cached);
      console.log(`✅ Loaded ${STATE.allWords.length} words from cache`);
      updateTotalCount();
      return;
    } catch (e) { localStorage.removeItem(CACHE_KEY); }
  }

  const grid = document.getElementById('vocab-grid');
  if (grid) grid.innerHTML = `<div class="loading-container">
    <div class="loading-spinner"></div>
    <p>Đang tải dữ liệu HSK từ nguồn mở (lần đầu ~3MB)...</p>
  </div>`;

  try {
    const url = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.min.json';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network error');
    const raw = await res.json();

    STATE.allWords = raw.map((w, idx) => parseWord(w, idx));
    localStorage.setItem(CACHE_KEY, JSON.stringify(STATE.allWords));
    console.log(`✅ Fetched & cached ${STATE.allWords.length} words`);
    updateTotalCount();
  } catch (e) {
    console.warn('Fetch failed, using built-in dataset', e);
    STATE.allWords = getBuiltinWords();
    updateTotalCount();
  }
}
function parseWord(w, idx) {
  const form = w.f && w.f[0] ? w.f[0] : {};
  const info = form.i || {};
  const meanings = form.m || [];
  const levelCodes = w.l || [];
  return {
    id: w.s + '_' + idx,
    simplified: w.s || '',
    traditional: form.t || w.s || '',
    pinyin: info.y || '',
    pinyinNum: info.n || '',
    meanings: meanings,
    meaningVi: translateMeanings(meanings),
    pos: (w.p || []).filter(Boolean),
    level: getHSKLevel(levelCodes),
    levelCodes: levelCodes,
    freq: w.q || 99999,
    radical: w.r || ''
  };
}

function translateMeanings(meanings) {
  if (!meanings || !meanings.length) return '';
  const parts = [];
  for (const m of meanings.slice(0, 4)) {
    const vi = translateToVi(m);
    if (vi && vi !== m) parts.push(vi);
    else parts.push(m);
  }
  return parts.join('; ');
}

function updateTotalCount() {
  const el = document.getElementById('stat-total-num');
  if (el) el.textContent = STATE.allWords.length.toLocaleString();
}

// Builtin fallback with 100 essential words
function getBuiltinWords() {
  const words = [
    { s: '你好', p: ['v'], l: ['t1', 'n1'], q: 500, f: [{ t: '你好', i: { y: 'nǐ hǎo' }, m: ['hello', 'hi'] }] },
    { s: '谢谢', p: ['v'], l: ['t1', 'n1'], q: 600, f: [{ t: '謝謝', i: { y: 'xiè xie' }, m: ['to thank', 'thanks'] }] },
    { s: '对不起', p: ['v'], l: ['t1', 'n1'], q: 800, f: [{ t: '對不起', i: { y: 'duì bu qǐ' }, m: ['sorry', 'to be sorry'] }] },
    { s: '再见', p: ['v'], l: ['t1', 'n1'], q: 700, f: [{ t: '再見', i: { y: 'zài jiàn' }, m: ['goodbye', 'see you'] }] },
    { s: '我', p: ['r'], l: ['t1', 'n1'], q: 1, f: [{ t: '我', i: { y: 'wǒ' }, m: ['I', 'me', 'my'] }] },
    { s: '你', p: ['r'], l: ['t1', 'n1'], q: 2, f: [{ t: '你', i: { y: 'nǐ' }, m: ['you'] }] },
    { s: '他', p: ['r'], l: ['t1', 'n1'], q: 3, f: [{ t: '他', i: { y: 'tā' }, m: ['he', 'him'] }] },
    { s: '她', p: ['r'], l: ['t1', 'n1'], q: 30, f: [{ t: '她', i: { y: 'tā' }, m: ['she', 'her'] }] },
    { s: '是', p: ['v'], l: ['t1', 'n1'], q: 4, f: [{ t: '是', i: { y: 'shì' }, m: ['to be', 'yes', 'correct'] }] },
    { s: '不', p: ['d'], l: ['t1', 'n1'], q: 9, f: [{ t: '不', i: { y: 'bù' }, m: ['no', 'not'] }] },
    { s: '有', p: ['v'], l: ['t1', 'n1'], q: 10, f: [{ t: '有', i: { y: 'yǒu' }, m: ['to have', 'there is'] }] },
    { s: '好', p: ['a'], l: ['t1', 'n1'], q: 11, f: [{ t: '好', i: { y: 'hǎo' }, m: ['good', 'well', 'nice'] }] },
    { s: '大', p: ['a'], l: ['t1', 'n1'], q: 20, f: [{ t: '大', i: { y: 'dà' }, m: ['big', 'large', 'great'] }] },
    { s: '小', p: ['a'], l: ['t1', 'n1'], q: 21, f: [{ t: '小', i: { y: 'xiǎo' }, m: ['small', 'little', 'young'] }] },
    { s: '中国', p: ['ns'], l: ['t1', 'n1'], q: 100, f: [{ t: '中國', i: { y: 'Zhōng guó' }, m: ['China'] }] },
    { s: '学生', p: ['n'], l: ['t1', 'n1'], q: 150, f: [{ t: '學生', i: { y: 'xué sheng' }, m: ['student'] }] },
    { s: '老师', p: ['n'], l: ['t1', 'n1'], q: 200, f: [{ t: '老師', i: { y: 'lǎo shī' }, m: ['teacher'] }] },
    { s: '朋友', p: ['n'], l: ['t1', 'n1'], q: 180, f: [{ t: '朋友', i: { y: 'péng you' }, m: ['friend'] }] },
    { s: '工作', p: ['n', 'v'], l: ['t2', 'n1'], q: 120, f: [{ t: '工作', i: { y: 'gōng zuò' }, m: ['work', 'to work', 'job'] }] },
    { s: '学习', p: ['v', 'vn'], l: ['t1', 'n1'], q: 130, f: [{ t: '學習', i: { y: 'xué xí' }, m: ['to study', 'to learn'] }] },
  ];
  return words.map((w, idx) => parseWord(w, idx));
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
  updateStatsCards();
  renderHskProgressBars();
  renderReviewList();
  renderQuizHistoryMini();
}

function updateStatsCards() {
  const p = STATE.progress;
  const seen = Object.keys(p.seenWords).length;
  const known = Object.keys(p.knownWords).filter(k => p.knownWords[k] === 'easy').length;
  const quizzes = p.quizHistory;
  const avgScore = quizzes.length
    ? Math.round(quizzes.reduce((s, q) => s + q.pct, 0) / quizzes.length) + '%'
    : '-';

  setEl('stat-words-num', seen.toLocaleString());
  setEl('stat-known-num', known.toLocaleString());
  setEl('stat-quiz-num', avgScore);
  setEl('stat-total-num', STATE.allWords.length.toLocaleString());
  setEl('streak-count', p.streak);
}

function renderHskProgressBars() {
  const container = document.getElementById('hsk-progress-bars');
  if (!container) return;
  const levels = [1, 2, 3, 4, 5, 6, 7];
  const levelNames = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7+'];
  let html = '';
  for (let i = 0; i < levels.length; i++) {
    const lv = levels[i];
    const total = STATE.allWords.filter(w => w.level === lv).length;
    if (!total) continue;
    const seen = STATE.allWords.filter(w => w.level === lv && STATE.progress.seenWords[w.id]).length;
    const pct = total ? Math.round(seen / total * 100) : 0;
    html += `<div class="hsk-progress-row">
      <div class="hsk-progress-label">${levelNames[i]}</div>
      <div class="hsk-progress-track">
        <div class="hsk-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="hsk-progress-count">${seen}/${total}</div>
    </div>`;
  }
  container.innerHTML = html || '<div class="loading-placeholder">Đang tải dữ liệu...</div>';
}

function renderReviewList() {
  const container = document.getElementById('review-today');
  if (!container) return;
  const hardWords = STATE.allWords.filter(w => STATE.progress.knownWords[w.id] === 'hard').slice(0, 5);
  if (!hardWords.length) {
    container.innerHTML = '<div class="empty-state-small">🎉 Không có từ cần ôn!</div>';
    return;
  }
  container.innerHTML = hardWords.map(w => `
    <div class="review-item" onclick="showWordModal('${escHtml(w.id)}')">
      <div class="review-char">${escHtml(w.simplified)}</div>
      <div class="review-info">
        <div class="review-pinyin">${escHtml(w.pinyin)}</div>
        <div class="review-meaning">${escHtml(w.meaningVi.substring(0, 40))}</div>
      </div>
    </div>`).join('');
}

function renderQuizHistoryMini() {
  const container = document.getElementById('quiz-history-mini');
  if (!container) return;
  const history = STATE.progress.quizHistory.slice(-5).reverse();
  if (!history.length) {
    container.innerHTML = '<div class="empty-state-small">Chưa có quiz nào</div>';
    return;
  }
  container.innerHTML = history.map(q => {
    const cls = q.pct >= 80 ? 'score-good' : q.pct >= 60 ? 'score-ok' : 'score-bad';
    return `<div class="history-item">
      <span>${q.date} · HSK${q.level || 'All'}</span>
      <span class="history-score ${cls}">${q.pct}%</span>
    </div>`;
  }).join('');
}

function startQuickStudy(level) {
  const lvNum = parseInt(level.replace('hsk', ''));
  document.getElementById('fc-level-select').value = String(lvNum);
  document.getElementById('fc-count-select').value = '20';
  navigateTo('flashcard');
  startFlashcard();
}

// ============================================================
// VOCABULARY PAGE
// ============================================================
function setupVocabControls() {
  // HSK level filter
  document.querySelectorAll('.hsk-filter-btns .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hsk-filter-btns .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.currentLevel = btn.dataset.level;
      STATE.currentPage = 1;
      renderVocabulary();
    });
  });

  // POS filter
  document.getElementById('pos-filter')?.addEventListener('change', e => {
    STATE.currentPos = e.target.value;
    STATE.currentPage = 1;
    renderVocabulary();
  });

  // Sort
  document.getElementById('sort-filter')?.addEventListener('change', e => {
    STATE.currentSort = e.target.value;
    STATE.currentPage = 1;
    renderVocabulary();
  });

  // Search
  let searchTimer;
  document.getElementById('vocab-search')?.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      STATE.searchQuery = e.target.value.trim();
      STATE.currentPage = 1;
      renderVocabulary();
    }, 300);
  });

  // View mode
  document.getElementById('view-grid')?.addEventListener('click', () => {
    STATE.viewMode = 'grid';
    document.getElementById('view-grid').classList.add('active');
    document.getElementById('view-list').classList.remove('active');
    document.getElementById('vocab-grid').classList.remove('list-view');
  });
  document.getElementById('view-list')?.addEventListener('click', () => {
    STATE.viewMode = 'list';
    document.getElementById('view-list').classList.add('active');
    document.getElementById('view-grid').classList.remove('active');
    document.getElementById('vocab-grid').classList.add('list-view');
  });
}

function renderVocabulary() {
  let words = [...STATE.allWords];

  // Filter by level
  if (STATE.currentLevel !== 'all') {
    const lv = parseInt(STATE.currentLevel);
    words = words.filter(w => w.level === lv);
  }
  // Filter by POS
  if (STATE.currentPos !== 'all') {
    words = words.filter(w => w.pos.includes(STATE.currentPos));
  }
  // Search
  if (STATE.searchQuery) {
    const q = STATE.searchQuery.toLowerCase();
    words = words.filter(w =>
      w.simplified.includes(q) ||
      w.traditional.includes(q) ||
      w.pinyin.toLowerCase().includes(q) ||
      w.meaningVi.toLowerCase().includes(q) ||
      w.meanings.some(m => m.toLowerCase().includes(q))
    );
  }
  // Sort
  if (STATE.currentSort === 'level') words.sort((a, b) => a.level - b.level || a.freq - b.freq);
  else if (STATE.currentSort === 'freq') words.sort((a, b) => a.freq - b.freq);
  else if (STATE.currentSort === 'alpha') words.sort((a, b) => a.simplified.localeCompare(b.simplified));

  STATE.filteredWords = words;

  const total = words.length;
  const totalPages = Math.ceil(total / STATE.pageSize);
  const start = (STATE.currentPage - 1) * STATE.pageSize;
  const pageWords = words.slice(start, start + STATE.pageSize);

  setEl('vocab-count-display', `${total.toLocaleString()} từ vựng`);

  // Render cards
  const grid = document.getElementById('vocab-grid');
  if (!pageWords.length) {
    grid.innerHTML = `<div class="loading-container"><p>Không tìm thấy từ nào 😢</p></div>`;
  } else {
    grid.innerHTML = pageWords.map(w => renderVocabCard(w)).join('');
  }

  if (STATE.viewMode === 'list') grid.classList.add('list-view');
  else grid.classList.remove('list-view');

  // Pagination
  renderPagination(totalPages);

  // Mark seen words
  pageWords.forEach(w => {
    STATE.progress.seenWords[w.id] = true;
  });
  saveProgress();
}

function renderVocabCard(w) {
  const isKnown = STATE.progress.knownWords[w.id] === 'easy';
  const lv = Math.min(w.level, 7);
  const meaning = w.meaningVi || w.meanings.slice(0, 2).join('; ');
  return `<div class="vocab-card ${isKnown ? 'known' : ''}" onclick="showWordById('${escHtml(w.id)}')">
    <div class="vocab-badge badge-hsk${lv}">HSK${lv}</div>
    <div class="vocab-char">${escHtml(w.simplified)}</div>
    <div class="vocab-pinyin">${escHtml(w.pinyin)}</div>
    <div class="vocab-meaning">${escHtml(meaning.substring(0, 60))}</div>
    ${isKnown ? '<div class="vocab-known-badge">✅</div>' : ''}
  </div>`;
}

function renderPagination(totalPages) {
  const el = document.getElementById('vocab-pagination');
  if (!el || totalPages <= 1) { if (el) el.innerHTML = ''; return; }
  const cur = STATE.currentPage;
  let pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages = [1];
    if (cur > 3) pages.push('...');
    for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
    if (cur < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }
  el.innerHTML = pages.map(p => {
    if (p === '...') return `<span class="page-btn" style="pointer-events:none">…</span>`;
    return `<button class="page-btn ${p === cur ? 'active' : ''}" onclick="goPage(${p})">${p}</button>`;
  }).join('');
}

function goPage(n) {
  STATE.currentPage = n;
  renderVocabulary();
  document.getElementById('page-vocabulary').scrollTo(0, 0);
}

// ============================================================
// WORD MODAL
// ============================================================
function showWordById(id) {
  const word = STATE.allWords.find(w => w.id === id);
  if (!word) return;
  showWordModal(word);
}

function showWordModal(word) {
  if (typeof word === 'string') {
    word = STATE.allWords.find(w => w.id === word);
    if (!word) return;
  }
  const lv = Math.min(word.level, 7);
  const isKnown = STATE.progress.knownWords[word.id] === 'easy';
  const meanings = word.meanings.slice(0, 6);

  const content = `
    <div class="modal-char">${escHtml(word.simplified)}</div>
    ${word.traditional !== word.simplified ? `<div class="modal-trad">繁體: ${escHtml(word.traditional)}</div>` : ''}
    <div class="modal-pinyin">${escHtml(word.pinyin)}</div>
    <div class="modal-level-badge"><span class="vocab-badge badge-hsk${lv}" style="position:static">HSK ${lv}</span></div>
    <div class="modal-meanings">
      <h4>Nghĩa</h4>
      ${meanings.map((m, i) => `<div class="modal-meaning-item">
        <span class="modal-meaning-num">${i + 1}.</span>
        <span>${escHtml(m)}</span>
      </div>`).join('')}
      ${word.meaningVi ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
        <span style="color:var(--gold);font-size:13px">🇻🇳 </span>
        <span style="color:var(--text-secondary);font-size:14px">${escHtml(word.meaningVi)}</span>
      </div>` : ''}
    </div>
    ${word.pos.length ? `<div style="margin-bottom:16px">
      <span style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px">Từ loại: </span>
      ${word.pos.map(p => `<span style="font-size:12px;color:var(--text-secondary)">${POS_MAP[p] || p}</span>`).join(' · ')}
    </div>` : ''}
    <div class="modal-actions">
      <button class="btn-primary" onclick="markWord('${escHtml(word.id)}','easy')">✅ Đã thuộc</button>
      <button class="btn-secondary" onclick="markWord('${escHtml(word.id)}','hard')">🔄 Cần ôn</button>
      <button class="btn-secondary" onclick="speakWord('${escHtml(word.simplified)}')">🔊 Nghe</button>
    </div>`;

  document.getElementById('modal-content').innerHTML = content;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function markWord(id, status) {
  STATE.progress.knownWords[id] = status;
  saveProgress();
  showToast(status === 'easy' ? '✅ Đã đánh dấu thuộc!' : '🔄 Đã thêm vào danh sách ôn tập');
  closeModal();
  updateStatsCards();
}

function speakWord(text) {
  if (!window.speechSynthesis) return showToast('Trình duyệt không hỗ trợ TTS');
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN'; u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ============================================================
// GRAMMAR PAGE
// ============================================================
function renderGrammar(filter = 'all') {
  const grid = document.getElementById('grammar-grid');
  if (!grid) return;
  let data = GRAMMAR_DATA;
  if (filter !== 'all') data = GRAMMAR_DATA.filter(g => g.levelRange === filter);

  grid.innerHTML = data.map(g => `
    <div class="grammar-card">
      <span class="grammar-level-badge">HSK ${g.level}</span>
      <div class="grammar-title">${escHtml(g.title)}</div>
      <div class="grammar-pattern">${escHtml(g.pattern)}</div>
      <div class="grammar-vi">${escHtml(g.vi)}</div>
      <div class="grammar-examples">
        ${g.examples.map(ex => `<div class="grammar-example">
          <div class="grammar-ex-cn">${ex.cn}</div>
          <div class="grammar-ex-py">${escHtml(ex.py)}</div>
          <div class="grammar-ex-vi">${escHtml(ex.vi)}</div>
        </div>`).join('')}
      </div>
    </div>`).join('');

  // Setup grammar filter buttons
  document.querySelectorAll('[data-glevel]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-glevel]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGrammar(btn.dataset.glevel);
    });
  });
}

// ============================================================
// FLASHCARD
// ============================================================
function startFlashcard() {
  const level = document.getElementById('fc-level-select').value;
  const count = parseInt(document.getElementById('fc-count-select').value);
  const front = document.getElementById('fc-front-select').value;

  let pool;
  if (level === 'review') {
    pool = STATE.allWords.filter(w => STATE.progress.knownWords[w.id] === 'hard');
    if (!pool.length) { showToast('Không có từ nào cần ôn!'); return; }
  } else if (level === 'all') {
    pool = [...STATE.allWords];
  } else {
    pool = STATE.allWords.filter(w => w.level === parseInt(level));
  }

  if (!pool.length) { showToast('Không có từ nào cho cấp độ này!'); return; }

  // Shuffle and pick
  const deck = shuffle(pool).slice(0, count);
  STATE.fc = { deck, idx: 0, flipped: false, results: { easy: 0, ok: 0, hard: 0 }, hardCards: [], front };

  document.getElementById('flashcard-area').style.display = 'block';
  document.getElementById('fc-result').style.display = 'none';
  renderFlashcard();
}

function renderFlashcard() {
  const { deck, idx, front } = STATE.fc;
  if (idx >= deck.length) { showFCResult(); return; }

  const word = deck[idx];
  const pct = (idx / deck.length * 100).toFixed(0);
  const lv = Math.min(word.level, 7);

  document.getElementById('fc-progress-fill').style.width = pct + '%';
  document.getElementById('fc-counter').textContent = `${idx + 1} / ${deck.length}`;
  document.getElementById('fc-level-badge').textContent = `HSK ${lv}`;

  const meaning = word.meaningVi || word.meanings.slice(0, 2).join('; ');

  if (front === 'chinese') {
    document.getElementById('fc-front-main').textContent = word.simplified;
    document.getElementById('fc-front-sub').textContent = '← Nhấn để xem nghĩa →';
    document.getElementById('fc-back-pinyin').textContent = word.pinyin;
    document.getElementById('fc-back-char').textContent = word.simplified;
    document.getElementById('fc-back-meaning').textContent = meaning;
  } else if (front === 'pinyin') {
    document.getElementById('fc-front-main').textContent = word.pinyin;
    document.getElementById('fc-front-sub').textContent = '← Nhấn để xem chữ Hán →';
    document.getElementById('fc-back-pinyin').textContent = word.pinyin;
    document.getElementById('fc-back-char').textContent = word.simplified;
    document.getElementById('fc-back-meaning').textContent = meaning;
  } else {
    document.getElementById('fc-front-main').innerHTML = `<span style="font-size:22px;font-family:var(--font-ui)">${escHtml(meaning.substring(0, 40))}</span>`;
    document.getElementById('fc-front-sub').textContent = '← Nhấn để xem chữ Hán →';
    document.getElementById('fc-back-pinyin').textContent = word.pinyin;
    document.getElementById('fc-back-char').textContent = word.simplified;
    document.getElementById('fc-back-meaning').textContent = meaning;
  }

  document.getElementById('fc-back-pos').textContent = word.pos.map(p => POS_MAP[p] || p).join(' / ') || '';

  const card = document.getElementById('flashcard');
  card.classList.remove('flipped');
  STATE.fc.flipped = false;
  document.getElementById('fc-buttons').style.display = 'none';

  STATE.progress.seenWords[word.id] = true;
  saveProgress();

  // Auto-speak
  speakWord(word.simplified);
}

function flipCard() {
  if (STATE.fc.flipped) return;
  STATE.fc.flipped = true;
  document.getElementById('flashcard').classList.add('flipped');
  document.getElementById('fc-buttons').style.display = 'flex';
}

function rateCard(rating) {
  const { deck, idx } = STATE.fc;
  const word = deck[idx];
  STATE.fc.results[rating]++;
  if (rating === 'hard') STATE.fc.hardCards.push(word);
  STATE.progress.knownWords[word.id] = rating;
  STATE.fc.idx++;
  saveProgress();
  renderFlashcard();
}

function skipCard() {
  STATE.fc.idx++;
  renderFlashcard();
}

function prevCard() {
  if (STATE.fc.idx > 0) { STATE.fc.idx--; renderFlashcard(); }
}

function showFCResult() {
  document.getElementById('flashcard-area').style.display = 'none';
  document.getElementById('fc-result').style.display = 'block';
  const { results } = STATE.fc;
  setEl('fc-result-easy', results.easy);
  setEl('fc-result-ok', results.ok);
  setEl('fc-result-hard', results.hard);
  updateStatsCards();
}

function retryHard() {
  if (!STATE.fc.hardCards.length) { showToast('Không có từ cần ôn!'); return; }
  STATE.fc = { ...STATE.fc, deck: shuffle(STATE.fc.hardCards), idx: 0, flipped: false, results: { easy: 0, ok: 0, hard: 0 }, hardCards: [] };
  document.getElementById('fc-result').style.display = 'none';
  document.getElementById('flashcard-area').style.display = 'block';
  renderFlashcard();
}

function resetFlashcard() {
  document.getElementById('fc-result').style.display = 'none';
  document.getElementById('flashcard-area').style.display = 'none';
}

// ============================================================
// QUIZ
// ============================================================
function setupQuizTypeCards() {
  document.querySelectorAll('.quiz-type-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.quiz-type-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      STATE.quiz.type = card.dataset.type;
    });
  });
}
setupQuizTypeCards();

function startQuiz() {
  const level = document.getElementById('quiz-level').value;
  const count = parseInt(document.getElementById('quiz-count').value);
  const timeSec = parseInt(document.getElementById('quiz-time').value);
  const type = STATE.quiz.type || 'meaning';

  let pool;
  if (level === 'all') pool = [...STATE.allWords];
  else pool = STATE.allWords.filter(w => w.level === parseInt(level));

  pool = pool.filter(w => w.meanings.length > 0 && w.simplified);
  if (pool.length < 10) { showToast('Chưa đủ dữ liệu. Hãy đợi tải xong!'); return; }

  const questions = buildQuestions(shuffle(pool).slice(0, count), type, pool);
  if (!questions.length) { showToast('Không thể tạo câu hỏi!'); return; }

  STATE.quiz = {
    questions, idx: 0, correct: 0, wrong: 0, type, level, count,
    timeSec, timer: null, startTime: Date.now(), wrongList: [], answered: false
  };

  document.getElementById('quiz-setup').style.display = 'none';
  document.getElementById('quiz-active').style.display = 'block';
  document.getElementById('quiz-result').style.display = 'none';

  renderQuestion();
}

function buildQuestions(words, type, pool) {
  return words.map(w => {
    const qtypes = type === 'mixed'
      ? ['meaning', 'hanzi', 'pinyin', 'fill'][Math.floor(Math.random() * 4)]
      : type;
    return buildOneQuestion(w, qtypes, pool);
  }).filter(Boolean);
}

function buildOneQuestion(word, type, pool) {
  const meaning = word.meaningVi || word.meanings.slice(0, 2).join('; ');
  if (!meaning || !word.simplified) return null;

  // Get 3 wrong options
  const others = shuffle(pool.filter(w => w.id !== word.id)).slice(0, 10);

  if (type === 'meaning') {
    const opts = shuffle([
      { text: meaning.substring(0, 50), correct: true },
      ...others.slice(0, 3).map(w => ({ text: (w.meaningVi || w.meanings[0] || '').substring(0, 50), correct: false }))
    ]);
    return { word, type, prompt: word.simplified, promptLabel: 'Nghĩa là gì?', opts };
  }
  if (type === 'hanzi') {
    const opts = shuffle([
      { text: word.simplified, correct: true },
      ...others.slice(0, 3).map(w => ({ text: w.simplified, correct: false }))
    ]);
    return { word, type, prompt: meaning.substring(0, 60), promptLabel: 'Chữ Hán nào đúng?', opts, promptIsText: true };
  }
  if (type === 'pinyin') {
    const opts = shuffle([
      { text: word.pinyin, correct: true },
      ...others.slice(0, 3).map(w => ({ text: w.pinyin, correct: false }))
    ]);
    return { word, type, prompt: word.simplified, promptLabel: 'Pinyin nào đúng?', opts };
  }
  if (type === 'fill') {
    return { word, type, prompt: word.simplified, promptLabel: 'Gõ pinyin:', opts: null, answer: word.pinyin };
  }
  if (type === 'listening') {
    const opts = shuffle([
      { text: word.simplified, correct: true },
      ...others.slice(0, 3).map(w => ({ text: w.simplified, correct: false }))
    ]);
    return { word, type, prompt: '🔊', promptLabel: 'Nghe và chọn chữ Hán đúng:', opts, isListening: true };
  }
  return null;
}

function renderQuestion() {
  const { questions, idx, correct, wrong, timeSec } = STATE.quiz;
  if (idx >= questions.length) { endQuiz(); return; }

  const q = questions[idx];
  STATE.quiz.answered = false;

  setEl('quiz-q-num', `Câu ${idx + 1}/${questions.length}`);
  setEl('quiz-type-label', getTypeName(q.type));
  setEl('q-type-badge', q.promptLabel);
  setEl('quiz-correct-live', `✅ ${correct}`);
  setEl('quiz-wrong-live', `❌ ${wrong}`);

  document.getElementById('quiz-feedback').style.display = 'none';

  // Question content
  const qContent = document.getElementById('question-content');
  if (q.type === 'listening') {
    qContent.innerHTML = `<button class="btn-primary" style="font-size:36px;padding:20px 40px" onclick="speakWord('${escHtml(q.word.simplified)}')">🔊</button><div style="margin-top:12px;font-size:13px;color:var(--text-muted)">Nhấn để nghe</div>`;
    speakWord(q.word.simplified);
  } else if (q.promptIsText) {
    qContent.innerHTML = `<div class="question-meaning">${escHtml(q.prompt)}</div>`;
  } else {
    const fontSize = q.prompt.length > 4 ? '48px' : '72px';
    qContent.innerHTML = `<div class="question-main" style="font-size:${fontSize}">${escHtml(q.prompt)}</div>`;
  }

  // Options
  const optsArea = document.getElementById('quiz-options-area');
  if (q.type === 'fill') {
    optsArea.innerHTML = `<div class="fill-input-wrap">
      <input class="fill-input" id="fill-input" placeholder="Gõ pinyin..." autocomplete="off" onkeydown="if(event.key==='Enter')checkFill()">
      <button class="btn-primary" onclick="checkFill()">Kiểm tra</button>
    </div>`;
    setTimeout(() => document.getElementById('fill-input')?.focus(), 100);
  } else {
    optsArea.innerHTML = (q.opts || []).map((opt, i) => {
      const fontSize = opt.text.length > 10 ? '14px' : '18px';
      return `<div class="quiz-option" style="font-size:${fontSize}" onclick="selectOption(this, ${opt.correct})" data-idx="${i}">${escHtml(opt.text)}</div>`;
    }).join('');
  }

  // Timer
  clearInterval(STATE.quiz.timer);
  if (timeSec > 0) {
    document.getElementById('quiz-timer-wrap').style.display = 'flex';
    let remaining = timeSec;
    setEl('quiz-timer-num', remaining);
    document.getElementById('quiz-timer-fill').style.width = '100%';
    document.getElementById('quiz-timer-fill').style.transition = `width ${timeSec}s linear`;
    setTimeout(() => { document.getElementById('quiz-timer-fill').style.width = '0%'; }, 50);

    STATE.quiz.timer = setInterval(() => {
      remaining--;
      setEl('quiz-timer-num', remaining);
      if (remaining <= 0) {
        clearInterval(STATE.quiz.timer);
        if (!STATE.quiz.answered) timeoutQuestion();
      }
    }, 1000);
  } else {
    document.getElementById('quiz-timer-wrap').style.display = 'none';
  }
}

function selectOption(el, isCorrect) {
  if (STATE.quiz.answered) return;
  STATE.quiz.answered = true;
  clearInterval(STATE.quiz.timer);

  document.querySelectorAll('.quiz-option').forEach(opt => {
    opt.style.pointerEvents = 'none';
  });

  if (isCorrect) {
    el.classList.add('correct');
    STATE.quiz.correct++;
    showFeedback(true, STATE.quiz.questions[STATE.quiz.idx]);
  } else {
    el.classList.add('wrong');
    STATE.quiz.wrong++;
    // Show correct
    document.querySelectorAll('.quiz-option').forEach(opt => {
      if (opt.onclick?.toString().includes('true')) opt.classList.add('correct');
    });
    const q = STATE.quiz.questions[STATE.quiz.idx];
    STATE.quiz.wrongList.push(q.word);
    showFeedback(false, q);
  }
}

function checkFill() {
  if (STATE.quiz.answered) return;
  STATE.quiz.answered = true;
  clearInterval(STATE.quiz.timer);

  const input = document.getElementById('fill-input');
  const userInput = (input?.value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const q = STATE.quiz.questions[STATE.quiz.idx];
  const correctPy = q.answer.toLowerCase();

  // Normalize pinyin (allow without tones)
  const stripTones = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[āáǎà]/g, 'a').replace(/[ēéěè]/g, 'e').replace(/[īíǐì]/g, 'i').replace(/[ōóǒò]/g, 'o').replace(/[ūúǔù]/g, 'u').replace(/[ǖǘǚǜ]/g, 'u');
  const isCorrect = userInput === correctPy || stripTones(userInput) === stripTones(correctPy);

  input.disabled = true;

  if (isCorrect) {
    STATE.quiz.correct++;
    showFeedback(true, q);
  } else {
    STATE.quiz.wrong++;
    STATE.quiz.wrongList.push(q.word);
    showFeedback(false, q, `Đáp án đúng: ${q.answer}`);
  }
}

function timeoutQuestion() {
  if (STATE.quiz.answered) return;
  STATE.quiz.answered = true;
  STATE.quiz.wrong++;
  const q = STATE.quiz.questions[STATE.quiz.idx];
  STATE.quiz.wrongList.push(q.word);
  showFeedback(false, q, 'Hết giờ!');
}

function showFeedback(isCorrect, q, extra = '') {
  const fb = document.getElementById('quiz-feedback');
  const word = q.word;
  const meaning = word.meaningVi || word.meanings.slice(0, 2).join('; ');
  setEl('feedback-icon', isCorrect ? '✅' : '❌');
  const fbText = document.getElementById('feedback-text');
  fbText.textContent = isCorrect ? 'Chính xác!' : 'Chưa đúng!';
  fbText.className = 'feedback-text ' + (isCorrect ? 'correct' : 'wrong');
  setEl('feedback-detail', extra || `${word.simplified} ${word.pinyin} — ${meaning.substring(0, 60)}`);
  fb.style.display = 'block';
}

function nextQuestion() {
  STATE.quiz.idx++;
  renderQuestion();
}

function endQuiz() {
  clearInterval(STATE.quiz.timer);
  document.getElementById('quiz-active').style.display = 'none';
  document.getElementById('quiz-result').style.display = 'block';

  const { correct, wrong, questions, wrongList, startTime, level } = STATE.quiz;
  const total = correct + wrong;
  const pct = total ? Math.round(correct / total * 100) : 0;
  const elapsed = Math.round((Date.now() - startTime) / 1000);

  const grade = pct >= 90 ? 'S' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : 'D';
  const msg = pct >= 90 ? '🏆 Xuất sắc!' : pct >= 70 ? '👍 Tốt lắm!' : pct >= 50 ? '💪 Cố gắng thêm!' : '📚 Cần ôn luyện thêm!';

  setEl('result-grade', grade);
  setEl('result-score-big', pct + '%');
  setEl('result-message', msg);
  setEl('rb-correct', correct);
  setEl('rb-wrong', wrong);
  setEl('rb-time', elapsed + 's');

  // Wrong answers
  const wrongSec = document.getElementById('wrong-answers-section');
  if (wrongList.length) {
    wrongSec.style.display = 'block';
    document.getElementById('wrong-answers-list').innerHTML = wrongList.map(w => {
      const m = w.meaningVi || w.meanings[0] || '';
      return `<div class="wrong-item">
        <div class="wrong-char">${escHtml(w.simplified)}</div>
        <div class="wrong-info">
          <div class="wrong-py">${escHtml(w.pinyin)}</div>
          <div class="wrong-meaning">${escHtml(m.substring(0, 50))}</div>
        </div>
        <span class="wrong-answer-badge">Sai</span>
      </div>`;
    }).join('');
  } else {
    wrongSec.style.display = 'none';
  }

  // Save to history
  STATE.progress.quizHistory.push({ date: today(), pct, correct, wrong, total, level, type: STATE.quiz.type });
  if (STATE.progress.quizHistory.length > 50) STATE.progress.quizHistory.shift();
  saveProgress();
  updateStatsCards();
}

function getTypeName(type) {
  return { meaning: 'Chọn Nghĩa', hanzi: 'Chọn Chữ Hán', pinyin: 'Chọn Pinyin', fill: 'Điền Pinyin', listening: 'Nghe & Chọn', mixed: 'Hỗn Hợp' }[type] || type;
}

function retryQuiz() {
  document.getElementById('quiz-result').style.display = 'none';
  startQuiz();
}

function resetQuiz() {
  document.getElementById('quiz-result').style.display = 'none';
  document.getElementById('quiz-setup').style.display = 'block';
}

// ============================================================
// PROGRESS PAGE
// ============================================================
function renderProgress() {
  renderHSKMap();
  setEl('streak-big', STATE.progress.streak);
  renderStreakCalendar();
  renderKnownByLevelChart();
  renderQuizHistoryFull();
}

function renderHSKMap() {
  const map = document.getElementById('hsk-map');
  if (!map) return;
  const colors = ['#3498db', '#2ecc71', '#f1c40f', '#f39c12', '#e74c3c', '#9b59b6', '#c0392b'];
  let html = '';
  for (let lv = 1; lv <= 7; lv++) {
    const total = STATE.allWords.filter(w => w.level === lv).length;
    if (!total) continue;
    const known = Object.keys(STATE.progress.knownWords).filter(id => {
      const w = STATE.allWords.find(w => w.id === id);
      return w && w.level === lv && STATE.progress.knownWords[id] === 'easy';
    }).length;
    const pct = Math.round(known / total * 100);
    const r = 25; const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100 * circ);
    html += `<div class="hsk-map-item">
      <div class="hsk-map-level">HSK ${lv}</div>
      <div class="hsk-map-ring">
        <svg width="60" height="60" viewBox="0 0 60 60">
          <circle class="hsk-map-ring-bg" cx="30" cy="30" r="${r}"/>
          <circle class="hsk-map-ring-fg" cx="30" cy="30" r="${r}"
            stroke="${colors[lv - 1]}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/>
        </svg>
        <div class="hsk-map-pct">${pct}%</div>
      </div>
      <div class="hsk-map-count">${known}/${total}</div>
    </div>`;
  }
  map.innerHTML = html;
}

function renderStreakCalendar() {
  const cal = document.getElementById('streak-calendar');
  if (!cal) return;
  const dates = STATE.progress.studyDates || [];
  const days = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  cal.innerHTML = days.map(d => `<div class="streak-day ${dates.includes(d) ? 'active' : ''}" title="${d}"></div>`).join('');
}

function renderKnownByLevelChart() {
  const chart = document.getElementById('known-by-level-chart');
  if (!chart) return;
  let html = '';
  for (let lv = 1; lv <= 7; lv++) {
    const total = STATE.allWords.filter(w => w.level === lv).length;
    if (!total) continue;
    const known = Object.keys(STATE.progress.knownWords).filter(id => {
      const w = STATE.allWords.find(w => w.id === id);
      return w && w.level === lv && STATE.progress.knownWords[id] === 'easy';
    }).length;
    const pct = Math.round(known / total * 100);
    html += `<div class="bar-row">
      <div class="bar-label">HSK ${lv}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      <div class="bar-count">${known}/${total} (${pct}%)</div>
    </div>`;
  }
  chart.innerHTML = html;
}

function renderQuizHistoryFull() {
  const el = document.getElementById('quiz-history-full');
  if (!el) return;
  const history = STATE.progress.quizHistory.slice(-10).reverse();
  if (!history.length) { el.innerHTML = '<div class="empty-state-small">Chưa có lịch sử quiz</div>'; return; }
  el.innerHTML = history.map(q => {
    const cls = q.pct >= 80 ? 'score-good' : q.pct >= 60 ? 'score-ok' : 'score-bad';
    return `<div class="history-item">
      <span>${q.date} · HSK${q.level || 'All'} · ${getTypeName(q.type)}</span>
      <span>${q.correct}/${q.total}</span>
      <span class="history-score ${cls}">${q.pct}%</span>
    </div>`;
  }).join('');
}

function resetAllProgress() {
  if (!confirm('Xóa toàn bộ tiến độ học? Không thể hoàn tác!')) return;
  STATE.progress = { knownWords: {}, seenWords: {}, quizHistory: [], streak: 0, lastStudyDate: '', studyDates: [] };
  saveProgress();
  renderDashboard();
  showToast('Đã xóa toàn bộ tiến độ');
}

function exportProgress() {
  const data = JSON.stringify(STATE.progress, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hsk-progress-${today()}.json`;
  a.click();
}

// ============================================================
// SEARCH PAGE
// ============================================================
function setupSearchPage() {
  const inp = document.getElementById('main-search-input');
  if (!inp) return;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  let timer;
  inp.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(doSearch, 400);
  });
}

function doSearch() {
  const q = document.getElementById('main-search-input').value.trim();
  if (!q) { document.getElementById('search-results').innerHTML = '<div class="search-empty"><div style="font-size:60px">🔍</div><p>Nhập từ để tìm kiếm</p></div>'; return; }

  const results = STATE.allWords.filter(w =>
    w.simplified.includes(q) ||
    w.traditional.includes(q) ||
    w.pinyin.toLowerCase().includes(q.toLowerCase()) ||
    w.meaningVi.toLowerCase().includes(q.toLowerCase()) ||
    w.meanings.some(m => m.toLowerCase().includes(q.toLowerCase()))
  ).slice(0, 30);

  const el = document.getElementById('search-results');
  if (!results.length) {
    el.innerHTML = `<div class="search-empty"><div style="font-size:40px">😕</div><p>Không tìm thấy từ nào cho "${escHtml(q)}"</p></div>`;
    return;
  }

  el.innerHTML = results.map(w => {
    const lv = Math.min(w.level, 7);
    const m = w.meaningVi || w.meanings.slice(0, 2).join('; ');
    const posStr = w.pos.map(p => POS_MAP[p] || p).join(', ');
    return `<div class="search-result-item" onclick="showWordById('${escHtml(w.id)}')">
      <div class="sr-char badge-hsk${lv}" style="background:none;-webkit-text-fill-color:inherit">${escHtml(w.simplified)}</div>
      <div class="sr-info">
        <div class="sr-pinyin">${escHtml(w.pinyin)}</div>
        <div class="sr-meaning">${escHtml(m.substring(0, 80))}</div>
        <div class="sr-pos">${escHtml(posStr)}</div>
      </div>
      <span class="vocab-badge badge-hsk${lv}" style="position:static;margin-left:auto">HSK${lv}</span>
    </div>`;
  }).join('');
}

function searchFor(q) {
  document.getElementById('main-search-input').value = q;
  doSearch();
}

// ============================================================
// PROGRESS & STORAGE
// ============================================================
function loadProgress() {
  try {
    const saved = localStorage.getItem('hsk_progress_v2');
    if (saved) {
      STATE.progress = { ...STATE.progress, ...JSON.parse(saved) };
    }
  } catch (e) { }
}

function saveProgress() {
  try {
    localStorage.setItem('hsk_progress_v2', JSON.stringify(STATE.progress));
  } catch (e) { }
}

function updateStreak() {
  const t = today();
  const p = STATE.progress;
  if (!p.studyDates) p.studyDates = [];

  if (p.lastStudyDate !== t) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().slice(0, 10);

    if (p.lastStudyDate === yStr) p.streak = (p.streak || 0) + 1;
    else if (p.lastStudyDate !== t) p.streak = 1;

    p.lastStudyDate = t;
    if (!p.studyDates.includes(t)) p.studyDates.push(t);
    if (p.studyDates.length > 60) p.studyDates = p.studyDates.slice(-60);
    saveProgress();
  }
  setEl('streak-count', p.streak || 1);
}

// ============================================================
// UTILS
// ============================================================
function setEl(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function showToast(msg, duration = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// Expose globals
window.navigateTo = navigateTo;
window.startQuiz = startQuiz;
window.startQuickStudy = startQuickStudy;
window.startFlashcard = startFlashcard;
window.flipCard = flipCard;
window.rateCard = rateCard;
window.skipCard = skipCard;
window.prevCard = prevCard;
window.retryHard = retryHard;
window.resetFlashcard = resetFlashcard;
window.selectOption = selectOption;
window.checkFill = checkFill;
window.nextQuestion = nextQuestion;
window.retryQuiz = retryQuiz;
window.resetQuiz = resetQuiz;
window.showWordById = showWordById;
window.showWordModal = showWordModal;
window.closeModal = closeModal;
window.markWord = markWord;
window.speakWord = speakWord;
window.doSearch = doSearch;
window.searchFor = searchFor;
window.goPage = goPage;
window.resetAllProgress = resetAllProgress;
window.exportProgress = exportProgress;

console.log('🚀 HSK Master app initialized!');
