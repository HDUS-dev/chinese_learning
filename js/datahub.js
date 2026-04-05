/**
 * HSK Master — Data Hub Module
 * Tự động lấy dữ liệu từ nhiều nguồn mở để train lượng lớn từ vựng
 */

// ============================================================
// DATA HUB STATE
// ============================================================
const DH = {
  results: [],           // Kết quả hiện tại đang hiển thị
  allResults: [],        // Toàn bộ kết quả chưa lọc
  extraWords: [],        // Words từ external sources (CEDICT, LevelPacks)
  sentences: [],         // Câu ví dụ đã lấy
  sourcesUsed: new Set(),
  miningActive: false,
  miningController: null,

  // Cache keys
  CACHE: {
    hsk:       'dh_hsk_v1',
    cedict:    'dh_cedict_entries_v1',
    sentences: 'dh_sentences_v2',
    levelpack: 'dh_levelpack_v1',
    extra:     'dh_extra_v1',
  }
};

// ============================================================
// INIT — gọi khi vào trang Data Hub
// ============================================================
function dhInit() {
  dhRefreshCacheInfo();
  dhUpdateStats();

  // Restore sentences từ cache
  try {
    const cached = localStorage.getItem(DH.CACHE.sentences);
    if (cached) {
      DH.sentences = JSON.parse(cached);
      DH.sourcesUsed.add('sentences');
    }
  } catch(e) {}

  // Check HSK đã cache chưa
  const hskCached = localStorage.getItem(DH.CACHE.hsk);
  if (hskCached) {
    try {
      const raw = JSON.parse(hskCached);
      // Support slim array format [simplified, traditional, pinyin, meanings, pos, level, freq]
      const count = Array.isArray(raw[0]) ? raw.length :
                    (raw.length > 0 && typeof raw[0] === 'object' ? raw.length : 0);
      setDhProg('hsk', 100, `✅ Đã cache ${count.toLocaleString()} từ`);
    } catch(e) {
      setDhProg('hsk', 100, '✅ Đã có cache HSK');
    }
    document.getElementById('dh-badge-hsk').textContent = '✅ Đã tải';
    document.getElementById('dh-badge-hsk').className = 'dh-src-badge badge-done';
    document.getElementById('dh-btn-hsk').textContent = '🔄 Tải lại';
    DH.sourcesUsed.add('hsk');
  }

  // Check LevelPack cache
  if (localStorage.getItem(DH.CACHE.levelpack)) {
    const lp = JSON.parse(localStorage.getItem(DH.CACHE.levelpack) || '{}');
    const total = Object.values(lp).reduce((s, a) => s + a.length, 0);
    setDhProg('levelpack', 100, `✅ ${total} từ từ level packs`);
    DH.sourcesUsed.add('levelpack');
  }

  dhUpdateStats();
}

// Hook vào navigation
const _origNavigateTo = window.navigateTo;
window.navigateTo = function(page) {
  _origNavigateTo(page);
  if (page === 'datahub') {
    setTimeout(dhInit, 50);
  }
};

// ============================================================
// MAIN FETCH DISPATCHER
// ============================================================
window.dhFetch = async function(source) {
  switch(source) {
    case 'hsk':        await dhFetchHSK(); break;
    case 'tatoeba':    await dhFetchTatoeba(); break;
    case 'cedict':     await dhFetchCedict(); break;
    case 'mining':     await dhStartMining(); break;
    case 'levelpack':  await dhFetchLevelPacks(); break;
  }
  dhUpdateStats();
};

// ============================================================
// SOURCE 1: HSK Complete Vocabulary
// ============================================================
async function dhFetchHSK() {
  const btn = document.getElementById('dh-btn-hsk');
  btn.disabled = true;
  btn.textContent = '⏳ Đang tải...';

  setDhProg('hsk', 10, 'Kết nối GitHub CDN...');

  try {
    const url = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.min.json';
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);

    setDhProg('hsk', 40, 'Đang phân tích dữ liệu...');
    const raw = await res.json();

    setDhProg('hsk', 70, 'Đang xử lý & cache...');

    // Parse tất cả từ
    const words = raw.map((w, idx) => {
      const form = w.f && w.f[0] ? w.f[0] : {};
      const info = form.i || {};
      return {
        id: w.s + '_' + idx,
        simplified: w.s || '',
        traditional: form.t || w.s || '',
        pinyin: info.y || '',
        meanings: form.m || [],
        pos: (w.p || []).filter(Boolean),
        level: getHSKLevel(w.l || []),
        freq: w.q || 99999,
        source: 'hsk_complete'
      };
    });

    // Try to cache (may fail due to quota)
    try {
      // Store slim version to save space
      const slim = words.map(w => [w.simplified, w.traditional, w.pinyin,
        w.meanings.slice(0,3), w.pos.slice(0,2), w.level, w.freq]);
      localStorage.setItem(DH.CACHE.hsk, JSON.stringify(slim));
    } catch(cacheErr) {
      console.warn('HSK cache quota exceeded, running without cache');
    }

    setDhProg('hsk', 100, `✅ ${words.length.toLocaleString()} từ đã tải`);
    document.getElementById('dh-badge-hsk').textContent = '✅ Đã tải';
    document.getElementById('dh-badge-hsk').className = 'dh-src-badge badge-done';
    btn.textContent = '🔄 Tải lại';

    DH.sourcesUsed.add('hsk');

    // Merge vào STATE nếu cần
    if (window.STATE && (!STATE.allWords || STATE.allWords.length < 100)) {
      STATE.allWords = words.map((w, i) => parseWord(
        { s: w.simplified, p: w.pos, l: w.level > 0 ? [`t${w.level}`] : [], q: w.freq,
          f: [{ t: w.traditional, i: { y: w.pinyin }, m: w.meanings }] }, i));
    }

    // Show in results
    dhShowResults(words.slice(0, 200).map(w => ({
      type: 'word',
      chinese: w.simplified,
      traditional: w.traditional,
      pinyin: w.pinyin,
      meaning: w.meanings.slice(0, 3).join('; '),
      level: 'HSK ' + w.level,
      source: 'HSK Complete'
    })), `HSK Complete — ${words.length} từ`);

    showToast(`✅ Đã tải ${words.length} từ HSK!`);
  } catch(e) {
    setDhProg('hsk', 0, '❌ Lỗi: ' + e.message);
    btn.textContent = '↻ Thử lại';
    showToast('❌ Không thể tải HSK data: ' + e.message);
  }
  btn.disabled = false;
}

// ============================================================
// SOURCE 2: Tatoeba API — Câu ví dụ
// ============================================================
async function dhFetchTatoeba() {
  const word = document.getElementById('dh-tatoeba-word').value.trim();
  const lang = document.getElementById('dh-tatoeba-lang').value;
  const btn = document.getElementById('dh-btn-tatoeba');

  if (!word) {
    showToast('⚠️ Nhập từ Hán để tìm câu ví dụ');
    document.getElementById('dh-tatoeba-word').focus();
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Đang tìm...';
  setDhProg('tatoeba', 20, `Tìm "${word}" trên Tatoeba...`);

  try {
    // Tatoeba API v2 — search Chinese sentences
    // Use CORS proxy because Tatoeba doesn't support direct browser fetch
    const baseUrl = `https://tatoeba.org/en/api_v0/search`;
    const params = new URLSearchParams({
      query: word,
      from: 'cmn',
      to: lang !== 'cmn' ? lang : '',
      limit: 30,
      sort: 'relevance'
    });

    const url = `${baseUrl}?${params}`;
    setDhProg('tatoeba', 40, 'Đang nhận phản hồi từ Tatoeba...');

    let results = [];

    try {
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        results = parseTatoebaResults(data, lang, word);
      }
    } catch(fetchErr) {
      // CORS fallback: use a proxy
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
      const res2 = await fetch(proxyUrl);
      if (!res2.ok) throw new Error('Không thể kết nối Tatoeba');
      const data = await res2.json();
      results = parseTatoebaResults(data, lang, word);
    }

    setDhProg('tatoeba', 80, `Tìm thấy ${results.length} câu...`);

    if (!results.length) {
      // Fallback: generate example sentences from existing vocabulary
      results = generateExampleSentences(word);
    }

    // Cache sentences
    DH.sentences = [...DH.sentences, ...results];
    if (DH.sentences.length > 5000) DH.sentences = DH.sentences.slice(-5000);
    try { localStorage.setItem(DH.CACHE.sentences, JSON.stringify(DH.sentences)); } catch(e) {}

    setDhProg('tatoeba', 100, `✅ ${results.length} câu ví dụ`);
    DH.sourcesUsed.add('tatoeba');
    document.getElementById('dh-badge-tatoeba').textContent = `✅ ${results.length} câu`;
    document.getElementById('dh-badge-tatoeba').className = 'dh-src-badge badge-done';

    dhShowResults(results, `Tatoeba — Câu ví dụ cho "${word}"`);
    showToast(`✅ Tìm thấy ${results.length} câu ví dụ!`);

  } catch(e) {
    setDhProg('tatoeba', 0, '❌ ' + e.message);
    // Fallback to offline sentence generation
    const fallback = generateExampleSentences(word);
    dhShowResults(fallback, `[Offline] Câu ví dụ cho "${word}"`);
    showToast('⚠️ Dùng câu offline (Tatoeba không khả dụng)');
  }
  btn.disabled = false;
  btn.textContent = '🔍 Tìm Câu Ví Dụ';
}

function parseTatoebaResults(data, lang, query) {
  if (!data || !data.results) return [];
  return data.results.slice(0, 30).map(item => {
    const cn = item.text || query;
    const trans = item.translations && item.translations[0];
    const transText = trans ? (Array.isArray(trans) ? trans[0]?.text : trans.text) : '';

    return {
      type: 'sentence',
      chinese: cn,
      pinyin: '',         // Tatoeba does not always have pinyin
      meaning: transText || '(no translation)',
      source: 'Tatoeba',
      level: 'real',
      id: item.id ? 'tat_' + item.id : 'tat_' + Math.random()
    };
  }).filter(r => r.chinese && r.chinese.match(/[\u4e00-\u9fff]/));
}

// Tạo câu ví dụ từ dữ liệu có sẵn (offline fallback)
function generateExampleSentences(word) {
  if (!window.STATE || !STATE.allWords) return [];

  // Find the word
  const wordObj = STATE.allWords.find(w =>
    w.simplified === word || w.simplified.includes(word));

  const templates = [
    `我${word}。`,
    `他${word}了。`,
    `你${word}吗？`,
    `我们${word}。`,
    `${word}很重要。`,
    `请${word}。`,
    `${word}是什么意思？`,
    `我喜欢${word}。`,
    `他不${word}。`,
    `老师说${word}。`
  ];

  const meanings = wordObj ? [wordObj.meaningVi || word] : [word];

  return templates.map((t, i) => ({
    type: 'sentence',
    chinese: t,
    pinyin: '',
    meaning: `[Mẫu câu] ${meanings[0]}`,
    source: 'Generated',
    level: wordObj ? 'HSK ' + wordObj.level : 'N/A',
    id: 'gen_' + word + '_' + i
  }));
}

// ============================================================
// SOURCE 3: CC-CEDICT Dictionary
// ============================================================
async function dhFetchCedict() {
  const searchWord = document.getElementById('dh-cedict-word').value.trim();
  const btn = document.getElementById('dh-btn-cedict');
  btn.disabled = true;
  btn.textContent = '⏳ Đang tải...';

  setDhProg('cedict', 5, 'Tải CC-CEDICT...');

  try {
    // Use a pre-parsed JSON version served via GitHub CDN
    const url = 'https://raw.githubusercontent.com/chrismccord/cedict_json/master/cedict.json';
    let entries = [];

    // Check cache — handle slim format
    const cached = localStorage.getItem(DH.CACHE.cedict);
    if (cached) {
      const raw2 = JSON.parse(cached);
      // normalize slim or full format
      entries = raw2.map(e => e.s ? {
        simplified: e.s, traditional: e.t, pinyin: e.p, definitions: e.d
      } : e);
      setDhProg('cedict', 50, `Đã cache: ${entries.length} mục`);
    } else {
      setDhProg('cedict', 10, 'Đang tải từ GitHub (~7MB)...');
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      setDhProg('cedict', 50, 'Đang parse...');
      entries = await res.json();

      try {
        // Try to cache slim version
        const slim = entries.slice(0, 30000).map(e => ({
          s: e.simplified, t: e.traditional,
          p: e.pinyin, d: (e.definitions || []).slice(0,3)
        }));
        localStorage.setItem(DH.CACHE.cedict, JSON.stringify(slim));
      } catch(e) {
        console.warn('CEDICT cache quota exceeded, running without cache');
      }
    }

    setDhProg('cedict', 80, `Đang tìm "${searchWord || 'tất cả'}"...`);

    // Filter if has search term
    let filtered = entries;
    if (searchWord) {
      filtered = entries.filter(e =>
        e.simplified?.includes(searchWord) ||
        e.traditional?.includes(searchWord) ||
        e.pinyin?.toLowerCase().includes(searchWord.toLowerCase()) ||
        e.definitions?.some(d => d.toLowerCase().includes(searchWord.toLowerCase()))
      ).slice(0, 100);
    } else {
      filtered = entries.slice(0, 200);
    }

    const results = filtered.map(e => ({
      type: 'word',
      chinese: e.simplified || '',
      traditional: e.traditional || '',
      pinyin: e.pinyin || '',
      meaning: (e.definitions || []).slice(0, 3).join('; '),
      level: 'CEDICT',
      source: 'CC-CEDICT'
    }));

    setDhProg('cedict', 100, `✅ ${filtered.length} kết quả / ${entries.length.toLocaleString()} tổng`);
    document.getElementById('dh-badge-cedict').textContent = '✅ Đã tải';
    document.getElementById('dh-badge-cedict').className = 'dh-src-badge badge-done';
    DH.sourcesUsed.add('cedict');

    dhShowResults(results, `CC-CEDICT — ${filtered.length} từ`);
    showToast(`✅ CEDICT: ${filtered.length} từ tìm thấy!`);

  } catch(e) {
    setDhProg('cedict', 0, '❌ ' + e.message);
    // Fallback: search in existing HSK data
    const fallback = dhSearchInHSK(searchWord);
    dhShowResults(fallback, `[Fallback HSK] "${searchWord}"`);
    showToast('⚠️ CEDICT không khả dụng, dùng HSK data');
  }

  btn.disabled = false;
  btn.textContent = '⬇ Tải & Tìm Kiếm';
}

function dhSearchInHSK(query) {
  if (!window.STATE || !STATE.allWords || !query) return [];
  return STATE.allWords.filter(w =>
    w.simplified.includes(query) ||
    w.pinyin.toLowerCase().includes(query.toLowerCase()) ||
    w.meaningVi.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 50).map(w => ({
    type: 'word', chinese: w.simplified, traditional: w.traditional,
    pinyin: w.pinyin, meaning: w.meaningVi || w.meanings.slice(0, 2).join('; '),
    level: 'HSK ' + w.level, source: 'HSK Master'
  }));
}

// ============================================================
// SOURCE 4: Auto Sentence Mining
// ============================================================
async function dhStartMining() {
  if (DH.miningActive) {
    DH.miningActive = false;
    document.getElementById('dh-btn-mining').textContent = '⛏️ Bắt Đầu Mining';
    showToast('⏹ Đã dừng mining');
    return;
  }

  const level = parseInt(document.getElementById('dh-mining-level').value);
  const countPerWord = parseInt(document.getElementById('dh-mining-count').value);
  const btn = document.getElementById('dh-btn-mining');

  // Get words for selected level
  let pool = [];
  if (window.STATE && STATE.allWords.length) {
    pool = STATE.allWords.filter(w => w.level === level);
  }

  if (!pool.length) {
    showToast('⚠️ Chưa có dữ liệu HSK ' + level + '. Hãy tải nguồn HSK trước!');
    return;
  }

  DH.miningActive = true;
  btn.textContent = '⏹ Dừng Mining';
  btn.classList.add('dh-btn-stop');

  const allSentences = [];
  const totalWords = Math.min(pool.length, 50); // Mine top 50 words at a time

  for (let i = 0; i < totalWords && DH.miningActive; i++) {
    const word = pool[i];
    const pct = Math.round((i / totalWords) * 100);
    setDhProg('mining', pct, `Mining ${i+1}/${totalWords}: ${word.simplified}...`);

    // Generate training sentences for this word
    const sentences = mineWordSentences(word, countPerWord);
    allSentences.push(...sentences);

    // Update live results every 5 words
    if (i % 5 === 0 || i === totalWords - 1) {
      dhShowResults([...allSentences].reverse().slice(0, 100),
        `⛏️ Mining HSK${level} — ${allSentences.length} câu`);
      dhUpdateStats();
    }

    // Small delay to not freeze UI
    await sleep(30);
  }

  // Cache results
  DH.sentences = [...DH.sentences, ...allSentences];
  if (DH.sentences.length > 10000) DH.sentences = DH.sentences.slice(-10000);
  try { localStorage.setItem(DH.CACHE.sentences, JSON.stringify(DH.sentences)); } catch(e) {}

  DH.miningActive = false;
  DH.sourcesUsed.add('mining');
  setDhProg('mining', 100, `✅ ${allSentences.length} câu đã khai thác`);
  btn.textContent = '⛏️ Bắt Đầu Mining';
  btn.classList.remove('dh-btn-stop');

  showToast(`✅ Mining xong! ${allSentences.length} câu từ HSK${level}`);
  dhUpdateStats();
}

function mineWordSentences(word, count) {
  const w = word.simplified;
  const pinyin = word.pinyin;
  const meaning = word.meaningVi || word.meanings[0] || '';
  const level = word.level;

  // Pattern library based on HSK level
  const patterns = {
    1: [
      `我${w}。`, `你${w}吗？`, `他${w}了。`, `这是${w}。`,
      `我不${w}。`, `${w}在哪里？`, `我有${w}。`
    ],
    2: [
      `我一直${w}。`, `他们都${w}。`, `你觉得${w}怎么样？`,
      `${w}很重要。`, `我想${w}一下。`, `你能${w}吗？`
    ],
    3: [
      `虽然很难，但我还是${w}了。`, `我们应该${w}才对。`,
      `${w}的时候要注意。`, `关于${w}，老师说过很多。`,
      `他${w}得很好。`
    ],
    4: [
      `对于这件事，我认为${w}是正确的。`,
      `随着时间推移，他逐渐${w}了。`,
      `${w}这件事让我印象深刻。`,
      `能够${w}真的很不容易。`
    ],
    5: [
      `在特定情况下，${w}是必要的策略。`,
      `经济发展与${w}密切相关。`,
      `从历史角度来看，${w}有其特殊意义。`
    ],
    6: [
      `${w}这一概念在哲学领域颇具争议。`,
      `从宏观角度审视，${w}折射出社会变迁。`,
      `${w}与现代化进程相互交织、相互影响。`
    ]
  };

  const levelPatterns = patterns[Math.min(level, 6)] || patterns[3];
  const selectedPatterns = shuffle(levelPatterns).slice(0, count);

  return selectedPatterns.map((sentence, i) => ({
    type: 'sentence',
    chinese: sentence,
    pinyin: `[${pinyin}]`,
    meaning: `[${meaning}] — Mẫu HSK${level}`,
    source: 'Mining',
    level: 'HSK ' + level,
    keyword: w,
    id: `mine_${w}_${i}`
  }));
}

// ============================================================
// SOURCE 5: HSK Level Packs
// ============================================================
async function dhFetchLevelPacks() {
  const btn = document.getElementById('dh-btn-levelpack');
  const selectedLevels = Array.from(
    document.querySelectorAll('.dh-level-checkboxes input:checked')
  ).map(cb => parseInt(cb.value));

  if (!selectedLevels.length) {
    showToast('⚠️ Chọn ít nhất một cấp độ HSK');
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Đang tải...';

  const levelData = {};
  const errors = [];

  // Multiple GitHub sources for HSK level data
  const LEVEL_SOURCES = {
    1: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk1.json',
    2: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk2.json',
    3: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk3.json',
    4: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk4.json',
    5: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk5.json',
    6: 'https://raw.githubusercontent.com/ivbeg/hsk-flashcards/master/hsk6.json',
  };

  // Fallback: generate from existing STATE
  const LEVEL_FALLBACK = (level) => {
    if (!window.STATE || !STATE.allWords) return [];
    return STATE.allWords.filter(w => w.level === level).map(w => ({
      simplified: w.simplified, traditional: w.traditional,
      pinyin: w.pinyin, meanings: w.meanings, level: level, source: 'HSK Master'
    }));
  };

  for (let i = 0; i < selectedLevels.length; i++) {
    const lv = selectedLevels[i];
    const pct = Math.round(((i + 0.5) / selectedLevels.length) * 100);
    setDhProg('levelpack', pct, `Tải HSK${lv}...`);

    try {
      const res = await fetch(LEVEL_SOURCES[lv]);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.json();

      // Normalize format
      levelData[lv] = (Array.isArray(raw) ? raw : Object.values(raw)).map(item => ({
        simplified: item.simplified || item.hanzi || item.word || item.s || '',
        traditional: item.traditional || item.trad || '',
        pinyin: item.pinyin || item.pin || '',
        meanings: Array.isArray(item.meanings) ? item.meanings :
                  (item.meaning ? [item.meaning] :
                  (item.definitions ? item.definitions :
                  [item.en || item.english || ''])),
        level: lv,
        source: `HSK${lv} Pack`
      })).filter(item => item.simplified);

    } catch(e) {
      console.warn(`HSK${lv} pack failed, using fallback:`, e.message);
      errors.push(lv);
      levelData[lv] = LEVEL_FALLBACK(lv);
    }

    await sleep(100);
  }

  // Cache
  try {
    const existing = JSON.parse(localStorage.getItem(DH.CACHE.levelpack) || '{}');
    const merged = {...existing, ...levelData};
    localStorage.setItem(DH.CACHE.levelpack, JSON.stringify(merged));
  } catch(e) {
    console.warn('LevelPack cache failed:', e);
  }

  const total = Object.values(levelData).reduce((s, a) => s + a.length, 0);
  setDhProg('levelpack', 100, `✅ ${total} từ từ HSK ${selectedLevels.join(', ')}`);
  DH.sourcesUsed.add('levelpack');

  // Show results
  const allWords = Object.values(levelData).flat();
  dhShowResults(allWords.slice(0, 300).map(w => ({
    type: 'word',
    chinese: w.simplified,
    traditional: w.traditional,
    pinyin: w.pinyin,
    meaning: Array.isArray(w.meanings) ? w.meanings.slice(0, 2).join('; ') : w.meanings,
    level: 'HSK ' + w.level,
    source: w.source || 'Level Pack'
  })), `Level Packs HSK ${selectedLevels.join('+')} — ${total} từ`);

  const errMsg = errors.length ? ` (${errors.length} cấp dùng offline)` : '';
  showToast(`✅ ${total} từ từ ${selectedLevels.length} cấp độ HSK${errMsg}`);

  btn.disabled = false;
  btn.textContent = '⬇ Tải Level Packs';
  dhUpdateStats();
}

// ============================================================
// IMPORT: File JSON / CSV
// ============================================================
window.dhImportFile = function(event) {
  const file = event.target.files[0];
  if (!file) return;

  const label = document.getElementById('dh-upload-area');
  label.style.borderColor = 'var(--gold)';

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target.result;
      let data = [];

      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(content);
        data = Array.isArray(parsed) ? parsed : Object.values(parsed);
      } else if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
        data = parseCSV(content);
      }

      if (!data.length) throw new Error('Không có dữ liệu');

      // Normalize
      const normalized = data.map((item, i) => ({
        type: 'word',
        chinese: item.simplified || item.hanzi || item.word || item.front || item.cn || '',
        traditional: item.traditional || '',
        pinyin: item.pinyin || item.pin || '',
        meaning: item.meaning || item.meanings?.join('; ') || item.vi || item.translation || item.back || '',
        level: item.level || 'Custom',
        source: 'Import: ' + file.name
      })).filter(item => item.chinese);

      setDhProg('import', 100, `✅ ${normalized.length} mục từ ${file.name}`);
      DH.sourcesUsed.add('import');
      label.style.borderColor = 'var(--success)';

      dhShowResults(normalized, `Import từ ${file.name} — ${normalized.length} mục`);
      showToast(`✅ Import thành công ${normalized.length} mục!`);
      dhUpdateStats();

    } catch(err) {
      setDhProg('import', 0, '❌ Lỗi đọc file: ' + err.message);
      label.style.borderColor = 'var(--danger)';
      showToast('❌ Lỗi import: ' + err.message);
    }
  };
  reader.readAsText(file, 'UTF-8');
};

function parseCSV(content) {
  const lines = content.split('\n').filter(l => l.trim());
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));

  return lines.slice(1).map(line => {
    const values = line.match(/(".*?"|[^,]+)/g) || [];
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (values[i] || '').replace(/^"|"$/g, '').trim();
    });
    return obj;
  });
}

// ============================================================
// EXPORT FUNCTIONS
// ============================================================
window.dhExportAll = function() {
  const data = {
    exportDate: new Date().toISOString(),
    vocabulary: DH.allResults.filter(r => r.type === 'word'),
    sentences: DH.sentences,
    sourcesUsed: [...DH.sourcesUsed],
    stats: {
      words: DH.allResults.filter(r => r.type === 'word').length,
      sentences: DH.sentences.length
    }
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hsk-data-hub-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  showToast('💾 Đã xuất dữ liệu!');
};

window.dhExportResults = function() {
  if (!DH.results.length) { showToast('⚠️ Không có kết quả để xuất'); return; }
  const blob = new Blob([JSON.stringify(DH.results, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `datahub-results-${Date.now()}.json`;
  a.click();
  showToast(`💾 Đã xuất ${DH.results.length} mục!`);
};

window.dhAddToVocab = function() {
  if (!DH.results.length) { showToast('⚠️ Không có kết quả'); return; }
  if (!window.STATE) { showToast('❌ App chưa sẵn sàng'); return; }

  const newWords = DH.results
    .filter(r => r.type === 'word' && r.chinese)
    .map((r, i) => ({
      id: r.chinese + '_dh_' + i,
      simplified: r.chinese,
      traditional: r.traditional || r.chinese,
      pinyin: r.pinyin || '',
      meanings: r.meaning ? [r.meaning] : [],
      meaningVi: r.meaning || '',
      pos: [],
      level: parseInt(r.level?.replace('HSK ', '')) || 7,
      freq: 50000 + i,
      source: r.source
    }));

  // Merge (avoid duplicates)
  const existingChars = new Set(STATE.allWords.map(w => w.simplified));
  const toAdd = newWords.filter(w => !existingChars.has(w.simplified));

  STATE.allWords = [...STATE.allWords, ...toAdd];
  showToast(`✅ Đã thêm ${toAdd.length} từ mới vào từ vựng!`);
};

// ============================================================
// RESULTS DISPLAY
// ============================================================
function dhShowResults(items, title = '') {
  DH.allResults = items;
  DH.results = items;

  const container = document.getElementById('dh-results');
  const countEl = document.getElementById('dh-result-count');

  if (countEl) countEl.textContent = `${items.length} kết quả${title ? ' — ' + title : ''}`;

  if (!items.length) {
    container.innerHTML = `<div class="dh-results-empty"><div style="font-size:48px">🔍</div><p>Không có kết quả</p></div>`;
    return;
  }

  const html = items.slice(0, 200).map(item => {
    if (item.type === 'sentence') {
      return `<div class="dh-result-item dh-sentence-item">
        <div class="dh-result-type-icon">💬</div>
        <div class="dh-result-body">
          <div class="dh-result-cn">${escHtml(item.chinese)}</div>
          ${item.pinyin ? `<div class="dh-result-py">${escHtml(item.pinyin)}</div>` : ''}
          <div class="dh-result-vi">${escHtml(item.meaning)}</div>
        </div>
        <div class="dh-result-meta">
          <span class="dh-result-source">${escHtml(item.source || '')}</span>
          ${item.level ? `<span class="dh-result-level">${escHtml(item.level)}</span>` : ''}
        </div>
      </div>`;
    }
    // word
    const lv = parseInt(item.level?.replace('HSK ', '')) || 7;
    const badgeCls = lv <= 6 ? `badge-hsk${Math.min(lv,7)}` : '';
    return `<div class="dh-result-item dh-word-item" onclick="dhQuickModal('${escHtml(item.chinese)}','${escHtml(item.pinyin)}','${escHtml(item.meaning)}','${escHtml(item.level)}')">
      <div class="dh-result-char ${badgeCls}">${escHtml(item.chinese)}</div>
      <div class="dh-result-body">
        <div class="dh-result-py">${escHtml(item.pinyin)}</div>
        <div class="dh-result-vi">${escHtml((item.meaning || '').substring(0, 80))}</div>
        ${item.traditional && item.traditional !== item.chinese ? `<div class="dh-result-trad">繁: ${escHtml(item.traditional)}</div>` : ''}
      </div>
      <div class="dh-result-meta">
        <span class="dh-result-source">${escHtml(item.source || '')}</span>
        ${item.level ? `<span class="dh-result-level">${escHtml(item.level)}</span>` : ''}
      </div>
    </div>`;
  }).join('');

  container.innerHTML = html + (items.length > 200
    ? `<div class="dh-more-notice">📊 Hiển thị 200/${items.length} kết quả — Xuất JSON để xem tất cả</div>`
    : '');
}

window.dhFilterResults = function() {
  const q = document.getElementById('dh-result-search').value.toLowerCase();
  if (!q) {
    DH.results = DH.allResults;
  } else {
    DH.results = DH.allResults.filter(r =>
      r.chinese?.toLowerCase().includes(q) ||
      r.pinyin?.toLowerCase().includes(q) ||
      r.meaning?.toLowerCase().includes(q)
    );
  }
  dhShowResults(DH.results);
};

window.dhClearResults = function() {
  DH.results = [];
  DH.allResults = [];
  document.getElementById('dh-results').innerHTML = `
    <div class="dh-results-empty">
      <div style="font-size:56px">📡</div>
      <p>Chọn một nguồn dữ liệu và nhấn tải xuống</p>
    </div>`;
  document.getElementById('dh-result-count').textContent = '0 kết quả';
};

window.dhQuickModal = function(cn, py, meaning, level) {
  const word = window.STATE?.allWords?.find(w => w.simplified === cn);
  if (word) { showWordModal(word); return; }

  // Show inline mini-modal
  const mc = document.getElementById('modal-content');
  if (mc) {
    mc.innerHTML = `
      <div class="modal-char">${escHtml(cn)}</div>
      <div class="modal-pinyin">${escHtml(py)}</div>
      <div class="modal-level-badge"><span class="vocab-badge" style="position:static;background:var(--primary-dark)">${escHtml(level)}</span></div>
      <div class="modal-meanings"><h4>Nghĩa</h4><div class="modal-meaning-item">${escHtml(meaning)}</div></div>
      <div class="modal-actions">
        <button class="btn-primary" onclick="speakWord('${escHtml(cn)}')">🔊 Nghe</button>
        <button class="btn-secondary" onclick="closeModal()">Đóng</button>
      </div>`;
    document.getElementById('modal-overlay').classList.add('open');
  }
};

// ============================================================
// CACHE MANAGER
// ============================================================
window.dhRefreshCacheInfo = function() {
  const grid = document.getElementById('dh-cache-grid');
  if (!grid) return;

  const cacheItems = [
    { key: DH.CACHE.hsk, label: 'HSK Complete', icon: '📚' },
    { key: DH.CACHE.cedict, label: 'CC-CEDICT', icon: '📖' },
    { key: DH.CACHE.sentences, label: 'Câu ví dụ', icon: '💬' },
    { key: DH.CACHE.levelpack, label: 'Level Packs', icon: '🗃️' },
    { key: 'hsk_data_v2', label: 'HSK App Cache', icon: '⚡' },
  ];

  grid.innerHTML = cacheItems.map(item => {
    try {
      const stored = localStorage.getItem(item.key);
      if (!stored) return `<div class="dh-cache-item dh-cache-empty">
        <span>${item.icon}</span>
        <div class="dh-cache-item-info">
          <div class="dh-cache-item-name">${item.label}</div>
          <div class="dh-cache-item-size">Chưa có</div>
        </div>
        <span class="dh-cache-status dh-cache-none">—</span>
      </div>`;

      const sizeKB = Math.round(stored.length * 2 / 1024);
      const parsed = JSON.parse(stored);
      const count = Array.isArray(parsed) ? parsed.length :
                    typeof parsed === 'object' ? Object.values(parsed).reduce((s, v) => s + (Array.isArray(v) ? v.length : 1), 0) : 1;

      return `<div class="dh-cache-item">
        <span>${item.icon}</span>
        <div class="dh-cache-item-info">
          <div class="dh-cache-item-name">${item.label}</div>
          <div class="dh-cache-item-size">${sizeKB > 1024 ? (sizeKB/1024).toFixed(1) + ' MB' : sizeKB + ' KB'} · ${count.toLocaleString()} mục</div>
        </div>
        <div>
          <span class="dh-cache-status dh-cache-ok">✅</span>
          <button class="dh-cache-del-btn" onclick="dhDeleteCache('${item.key}')">🗑</button>
        </div>
      </div>`;
    } catch(e) {
      return `<div class="dh-cache-item dh-cache-error">
        <span>${item.icon}</span>
        <div class="dh-cache-item-info">
          <div class="dh-cache-item-name">${item.label}</div>
          <div class="dh-cache-item-size">Lỗi cache</div>
        </div>
        <span class="dh-cache-status">❌</span>
      </div>`;
    }
  }).join('');

  dhUpdateStats();
};

window.dhDeleteCache = function(key) {
  localStorage.removeItem(key);
  dhRefreshCacheInfo();
  showToast('🗑️ Đã xóa cache: ' + key);
};

window.dhClearAllCache = function() {
  if (!confirm('Xóa toàn bộ cache Data Hub? Sẽ cần tải lại dữ liệu!')) return;
  Object.values(DH.CACHE).forEach(k => localStorage.removeItem(k));
  localStorage.removeItem('hsk_data_v2');
  DH.sentences = [];
  DH.sourcesUsed.clear();
  dhRefreshCacheInfo();
  dhUpdateStats();
  showToast('🗑️ Đã xóa toàn bộ cache!');
};

// ============================================================
// STATS UPDATE
// ============================================================
function dhUpdateStats() {
  // Count words
  let wordCount = 0;
  try {
    const hskCache = localStorage.getItem(DH.CACHE.hsk);
    if (hskCache) wordCount += JSON.parse(hskCache).length;
    const lvCache = localStorage.getItem(DH.CACHE.levelpack);
    if (lvCache) {
      const lv = JSON.parse(lvCache);
      wordCount += Object.values(lv).reduce((s, a) => s + a.length, 0);
    }
    if (window.STATE?.allWords) wordCount = Math.max(wordCount, STATE.allWords.length);
  } catch(e) {}

  // Count sentences
  const sentCount = DH.sentences.length;

  // Total cache size
  let totalKB = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith('dh_') || k.startsWith('hsk_')) {
        totalKB += (localStorage.getItem(k) || '').length * 2 / 1024;
      }
    }
  } catch(e) {}

  const sizeStr = totalKB > 1024 ? (totalKB/1024).toFixed(1) + ' MB' : Math.round(totalKB) + ' KB';

  setElSafe('dh-count-words', wordCount.toLocaleString());
  setElSafe('dh-count-sents', sentCount.toLocaleString());
  setElSafe('dh-count-extra', DH.sourcesUsed.size);
  setElSafe('dh-count-size', sizeStr);
}

// ============================================================
// HELPERS
// ============================================================
function setDhProg(src, pct, text) {
  const fill = document.getElementById(`dh-fill-${src}`);
  const label = document.getElementById(`dh-text-${src}`);
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = text;
}

function setElSafe(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Re-expose escHtml if not already global
if (typeof window.escHtml === 'undefined') {
  window.escHtml = function(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
}

// Expose global functions
window.dhFetch = window.dhFetch;
window.dhImportFile = window.dhImportFile;
window.dhExportAll = window.dhExportAll;
window.dhExportResults = window.dhExportResults;
window.dhAddToVocab = window.dhAddToVocab;
window.dhFilterResults = window.dhFilterResults;
window.dhClearResults = window.dhClearResults;
window.dhRefreshCacheInfo = window.dhRefreshCacheInfo;
window.dhDeleteCache = window.dhDeleteCache;
window.dhClearAllCache = window.dhClearAllCache;
window.dhQuickModal = window.dhQuickModal;

console.log('📡 Data Hub module loaded!');
