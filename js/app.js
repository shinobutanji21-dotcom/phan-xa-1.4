// =========================================================
// APP VERSION
// =========================================================
const APP_VERSION = '1.4.0';
document.addEventListener('DOMContentLoaded', ()=>{
  const el = document.getElementById('app-version');
  if(el) el.textContent = 'v' + APP_VERSION;
});
if(document.readyState !== 'loading'){
  const el = document.getElementById('app-version');
  if(el) el.textContent = 'v' + APP_VERSION;
}

// register service worker for offline use (only works over https / localhost, safely ignored otherwise)
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('service-worker.js').catch(()=>{ /* offline caching unavailable, app still works online */ });
  });
}

// World languages supported for pronunciation (used by both Reflex and Counter tabs).
// `code` = ISO 639-1 prefix used to match browser TTS voices, `speech` = default BCP47 tag.
const WORLD_LANGS = [
  { code:'vi', label:'Tiếng Việt',        speech:'vi-VN' },
  { code:'en', label:'English',           speech:'en-US' },
  { code:'ja', label:'日本語',             speech:'ja-JP' },
  { code:'ko', label:'한국어',             speech:'ko-KR' },
  { code:'zh', label:'中文',               speech:'zh-CN' },
  { code:'fr', label:'Français',          speech:'fr-FR' },
  { code:'it', label:'Italiano',          speech:'it-IT' },
  { code:'es', label:'Español',           speech:'es-ES' },
  { code:'de', label:'Deutsch',           speech:'de-DE' },
  { code:'pt', label:'Português',         speech:'pt-PT' },
  { code:'ru', label:'Русский',           speech:'ru-RU' },
  { code:'th', label:'ภาษาไทย',           speech:'th-TH' },
  { code:'id', label:'Bahasa Indonesia',  speech:'id-ID' },
];
const CJK_CODES = ['ja','zh','ko'];
const UI_PHRASES = {
  ready: { vi:'SẴN SÀNG', en:'READY', ja:'準備完了', ko:'준비완료', zh:'准备就绪', fr:'PRÊT', it:'PRONTO', es:'LISTO', de:'BEREIT', pt:'PRONTO', ru:'ГОТОВ', th:'พร้อม', id:'SIAP' },
  start: { vi:'BẮT ĐẦU', en:'START', ja:'スタート', ko:'시작', zh:'开始', fr:'DÉPART', it:'VIA', es:'EMPEZAR', de:'START', pt:'INÍCIO', ru:'СТАРТ', th:'เริ่ม', id:'MULAI' },
  done: { vi:'HOÀN THÀNH', en:'DONE', ja:'終了', ko:'완료', zh:'完成', fr:'TERMINÉ', it:'FATTO', es:'HECHO', de:'FERTIG', pt:'CONCLUÍDO', ru:'ГОТОВО', th:'เสร็จ', id:'SELESAI' },
};
function uiPhrase(key){ return (UI_PHRASES[key] && UI_PHRASES[key][language]) || UI_PHRASES[key].vi; }

// Each move: `vi` is the canonical Vietnamese label (used in the management list).
// `tr` holds verified translations for other languages. Directions (5 basic words)
// are covered in all languages; specialised shot names are covered where the
// translation is well established (English/Japanese/French/Italian/Spanish/
// German/Portuguese/Chinese/Korean) — languages not listed for a given shot will
// simply fall back to the Vietnamese term + Vietnamese voice.
const MOVE_PRESETS = [
  { id:'tren', vi:'Trên', tr:{ en:'Up', ja:'上', ko:'위', zh:'上', fr:'Haut', it:'Alto', es:'Arriba', de:'Oben', pt:'Cima', ru:'Вверх', th:'ขึ้น', id:'Atas' } },
  { id:'duoi', vi:'Dưới', tr:{ en:'Down', ja:'下', ko:'아래', zh:'下', fr:'Bas', it:'Basso', es:'Abajo', de:'Unten', pt:'Baixo', ru:'Вниз', th:'ลง', id:'Bawah' } },
  { id:'trai', vi:'Trái', tr:{ en:'Left', ja:'左', ko:'왼쪽', zh:'左', fr:'Gauche', it:'Sinistra', es:'Izquierda', de:'Links', pt:'Esquerda', ru:'Влево', th:'ซ้าย', id:'Kiri' } },
  { id:'phai', vi:'Phải', tr:{ en:'Right', ja:'右', ko:'오른쪽', zh:'右', fr:'Droite', it:'Destra', es:'Derecha', de:'Rechts', pt:'Direita', ru:'Вправо', th:'ขวา', id:'Kanan' } },
  { id:'giua', vi:'Giữa', tr:{ en:'Middle', ja:'中央', ko:'가운데', zh:'中间', fr:'Centre', it:'Centro', es:'Centro', de:'Mitte', pt:'Centro', ru:'Центр', th:'กลาง', id:'Tengah' } },
  { id:'tat_cheo', vi:'Tạt chéo', tr:{ en:'Cross Drive', ja:'クロスドライブ', fr:'Drive croisé', it:'Drive incrociato', es:'Drive cruzado', de:'Cross-Drive', pt:'Drive cruzado', zh:'斜线抽球', ko:'크로스 드라이브' } },
  { id:'tat_thang', vi:'Tạt thẳng', tr:{ en:'Straight Drive', ja:'ストレートドライブ', fr:'Drive droit', it:'Drive dritto', es:'Drive recto', de:'Gerader Drive', pt:'Drive reto', zh:'直线抽球', ko:'스트레이트 드라이브' } },
  { id:'dap', vi:'Đập', tr:{ en:'Smash', ja:'スマッシュ', fr:'Smash', it:'Schiacciata', es:'Remate', de:'Schmetterball', pt:'Smash', zh:'杀球', ko:'스매시' } },
  { id:'dap_cheo', vi:'Đập chéo', tr:{ en:'Cross Smash', ja:'クロススマッシュ', fr:'Smash croisé', it:'Schiacciata incrociata', es:'Remate cruzado', de:'Cross-Schmetterball', pt:'Smash cruzado', zh:'斜线杀球', ko:'크로스 스매시' } },
  { id:'dap_thang', vi:'Đập thẳng', tr:{ en:'Straight Smash', ja:'ストレートスマッシュ', fr:'Smash droit', it:'Schiacciata dritta', es:'Remate recto', de:'Gerader Schmetterball', pt:'Smash reto', zh:'直线杀球', ko:'스트레이트 스매시' } },
  { id:'bo_nho', vi:'Bỏ nhỏ', tr:{ en:'Drop Shot', ja:'ドロップ', fr:'Amorti', it:'Palla corta', es:'Dejada', de:'Stoppball', pt:'Drop', zh:'吊球', ko:'드롭샷' } },
  { id:'phong', vi:'Phông', tr:{ en:'Clear', ja:'クリア', fr:'Dégagement', it:'Palla alta', es:'Globo', de:'Clear', pt:'Clear', zh:'高远球', ko:'클리어' } },
  { id:'loc', vi:'Lốp cầu', tr:{ en:'Lob', ja:'ロブ', fr:'Lob', it:'Pallonetto', es:'Globo corto', de:'Lob', pt:'Lob', zh:'挑球', ko:'로브' } },
  { id:'keo_luoi', vi:'Kéo lưới', tr:{ en:'Net Lift', ja:'ネットリフト', fr:'Relevé au filet', it:'Alzata dalla rete', es:'Elevación de red', de:'Netzheber', pt:'Elevação de rede', zh:'网前挑球', ko:'네트 리프트' } },
  { id:'ke_thang', vi:'Kê thẳng', tr:{ en:'Straight Block', ja:'ストレートブロック', fr:'Bloc droit', it:'Blocco dritto', es:'Bloqueo recto', de:'Gerader Block', pt:'Bloqueio reto', zh:'直线挡网', ko:'스트레이트 블록' } },
  { id:'chan_luoi', vi:'Chặn lưới', tr:{ en:'Net Push', ja:'プッシュ', fr:'Poussette au filet', it:'Spinta a rete', es:'Empuje de red', de:'Netzschiebe', pt:'Empurrão de rede', zh:'推球', ko:'푸시' } },
  { id:'cat_cau', vi:'Cắt cầu', tr:{ en:'Slice', ja:'スライス', fr:'Coupé', it:'Taglio', es:'Cortado', de:'Slice', pt:'Cortado', zh:'切球', ko:'슬라이스' } },
  { id:'moc_cau', vi:'Móc cầu', tr:{ en:'Around-the-head Shot', ja:'回り込みショット', fr:"Coup au-dessus de la tête", it:'Colpo sopra la testa', es:'Golpe por encima de la cabeza', de:'Rundumschlag', pt:'Golpe por cima da cabeça', zh:'头顶球', ko:'어라운드 더 헤드' } },
  { id:'nhu_luoi', vi:'Nhử lưới', tr:{ en:'Net Feint', ja:'ネットフェイント', fr:'Feinte au filet', it:'Finta a rete', es:'Amague de red', de:'Netzfinte', pt:'Amague de rede', zh:'网前假动作', ko:'네트 페인트' } },
  { id:'vo_cau', vi:'Vồ cầu', tr:{ en:'Net Kill', ja:'ネットキル', fr:'Smash au filet', it:'Schiacciata a rete', es:'Remate de red', de:'Netzkill', pt:'Smash de rede', zh:'扑球', ko:'네트 킬' } },
  { id:'bat_cau', vi:'Bạt cầu', tr:{ en:'Half Smash', ja:'ハーフスマッシュ', fr:'Demi-smash', it:'Mezza schiacciata', es:'Medio remate', de:'Halbschmetterball', pt:'Meio smash', zh:'劈吊', ko:'하프 스매시' } },
  { id:'giao_ngan', vi:'Giao ngắn', tr:{ en:'Short Serve', ja:'ショートサーブ', fr:'Service court', it:'Servizio corto', es:'Saque corto', de:'Kurzer Aufschlag', pt:'Serviço curto', zh:'短发球', ko:'숏 서브' } },
  { id:'giao_dai', vi:'Giao dài', tr:{ en:'Long Serve', ja:'ロングサーブ', fr:'Service long', it:'Servizio lungo', es:'Saque largo', de:'Langer Aufschlag', pt:'Serviço longo', zh:'长发球', ko:'롱 서브' } },
];
const MOVES_STORE_KEY = 'reflex_moves_v1';

function loadMovesStore(){
  try{
    const raw = localStorage.getItem(MOVES_STORE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      if(parsed && Array.isArray(parsed.order) && Array.isArray(parsed.enabled)){
        if(!parsed.overrides) parsed.overrides = {};
        return parsed;
      }
    }
  }catch(e){}
  return {
    order: MOVE_PRESETS.map(m=>m.id),
    enabled: MOVE_PRESETS.map(m=>m.id),
    custom: {},
    overrides: {}
  };
}
let movesStore = loadMovesStore();

// movesMap: id -> {vi, tr, isCustom}
let movesMap = {};
function rebuildMovesMap(){
  movesMap = {};
  MOVE_PRESETS.forEach(m => movesMap[m.id] = { vi:m.vi, tr:m.tr||{}, isCustom:false });
  Object.keys(movesStore.custom||{}).forEach(id=>{
    movesMap[id] = { vi: movesStore.custom[id].vi, tr:{}, isCustom:true };
  });
  // apply any renamed labels (works for both presets and custom items)
  Object.keys(movesStore.overrides||{}).forEach(id=>{
    if(movesMap[id]) movesMap[id].vi = movesStore.overrides[id];
  });
  // ensure order/enabled only reference ids that still exist
  movesStore.order = movesStore.order.filter(id => movesMap[id]);
  movesStore.enabled = movesStore.enabled.filter(id => movesMap[id]);
  // append any preset ids missing from order (e.g. app updated with new presets)
  MOVE_PRESETS.forEach(m=>{ if(!movesStore.order.includes(m.id)) movesStore.order.push(m.id); });
}
rebuildMovesMap();

function saveMovesStore(){
  try{ localStorage.setItem(MOVES_STORE_KEY, JSON.stringify(movesStore)); }catch(e){}
}

function getLabelFor(id, lang){
  const m = movesMap[id];
  if(!m) return { text:id, lang:'vi' };
  if(lang !== 'vi' && m.tr && m.tr[lang]) return { text: m.tr[lang], lang };
  return { text: m.vi, lang:'vi' };
}

let language = 'vi';
let enabledSet = new Set(movesStore.enabled);
let orderKeys = [...movesStore.order];
let orderMode = 'random';
let mode = 'count';
let running = false;
let roundCount = 0;
let startTime = 0;
let lastKey = null;
let seqIndex = -1;
let voiceOn = true;
let lightOn = true;
let timeoutId = null;
let elapsedTimerId = null;
let voiceEndFallbackTimer = null;
let currentVoiceList = [];
let voicePrefs = {}; // lang -> voiceURI

// ---- persisted reflex settings (language, speed, toggles, etc.) ----
const REFLEX_SETTINGS_KEY = 'reflex_settings_v1';
function loadReflexSettings(){
  try{
    const raw = localStorage.getItem(REFLEX_SETTINGS_KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s && typeof s === 'object'){
        if(s.language) language = s.language;
        if(s.orderMode) orderMode = s.orderMode;
        if(s.mode) mode = s.mode;
        if(typeof s.voiceOn === 'boolean') voiceOn = s.voiceOn;
        if(typeof s.lightOn === 'boolean') lightOn = s.lightOn;
        if(s.voicePrefs) voicePrefs = s.voicePrefs;
        return s;
      }
    }
  }catch(e){}
  return {};
}
const savedReflexSettings = loadReflexSettings();
function saveReflexSettings(){
  try{
    localStorage.setItem(REFLEX_SETTINGS_KEY, JSON.stringify({
      language, orderMode, mode, voiceOn, lightOn, voicePrefs,
      rounds: parseInt(document.getElementById('rounds').value||'20',10),
      minutes: parseFloat(document.getElementById('minutes').value||'3'),
      speed: parseInt(speedInput.value||'5',10)
    }));
  }catch(e){}
}

const readout = document.getElementById('readout');
const readoutText = document.getElementById('readout-text');
const startBtn = document.getElementById('start-btn');
const statCount = document.getElementById('stat-count');
const statTime = document.getElementById('stat-time');
const speedInput = document.getElementById('speed');
const speedVal = document.getElementById('speed-val');
const hint = document.getElementById('hint');
const flashOverlay = document.getElementById('flash-overlay');
const dirListEl = document.getElementById('dir-list');
const voiceSelect = document.getElementById('voice-select');
const voiceNote = document.getElementById('voice-note');

// apply persisted values that need DOM elements (rounds/minutes/speed)
if(typeof savedReflexSettings.rounds === 'number') document.getElementById('rounds').value = savedReflexSettings.rounds;
if(typeof savedReflexSettings.minutes === 'number') document.getElementById('minutes').value = savedReflexSettings.minutes;
if(typeof savedReflexSettings.speed === 'number') speedInput.value = savedReflexSettings.speed;
readoutText.textContent = uiPhrase('ready');

// =========================================================
// CUSTOM MODAL (replaces confirm()/prompt())
// iOS silently disables window.prompt() for web apps opened from the
// home screen ("Add to Home Screen"), so this app never relies on it.
// =========================================================
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalInput = document.getElementById('modal-input');
const modalOkBtn = document.getElementById('modal-ok');
const modalCancelBtn = document.getElementById('modal-cancel');

function openModal(opts){
  return new Promise((resolve)=>{
    modalTitle.textContent = opts.title || '';
    const isPrompt = !!opts.isPrompt;
    modalInput.style.display = isPrompt ? '' : 'none';
    modalInput.value = opts.defaultValue || '';
    modalCancelBtn.style.display = opts.hideCancel ? 'none' : '';
    modalOkBtn.textContent = opts.okText || 'Đồng ý';
    modalCancelBtn.textContent = opts.cancelText || 'Huỷ';
    modalBackdrop.classList.add('open');
    if(isPrompt) setTimeout(()=>{ modalInput.focus(); modalInput.select(); }, 30);

    function cleanup(result){
      modalBackdrop.classList.remove('open');
      modalOkBtn.removeEventListener('click', onOk);
      modalCancelBtn.removeEventListener('click', onCancel);
      modalInput.removeEventListener('keydown', onKey);
      resolve(result);
    }
    function onOk(){ cleanup(isPrompt ? modalInput.value.trim() : true); }
    function onCancel(){ cleanup(isPrompt ? null : false); }
    function onKey(e){
      if(e.key === 'Enter'){ e.preventDefault(); onOk(); }
      else if(e.key === 'Escape'){ onCancel(); }
    }
    modalOkBtn.addEventListener('click', onOk);
    modalCancelBtn.addEventListener('click', onCancel);
    modalInput.addEventListener('keydown', onKey);
  });
}
function showConfirm(title){
  return openModal({ title, isPrompt:false });
}
function showPrompt(title, defaultValue){
  return openModal({ title, isPrompt:true, defaultValue });
}
function showAlert(title){
  return openModal({ title, isPrompt:false, hideCancel:true, okText:'Đã hiểu' });
}

// ---- voice selection: prefer higher quality voices ----
function scoreVoice(v){
  let s = 0;
  const name = v.name.toLowerCase();
  if(name.includes('enhanced') || name.includes('premium') || name.includes('neural') || name.includes('nâng cao')) s += 6;
  if(name.includes('google')) s += 3;
  if(v.localService) s += 1;
  return s;
}
function getVoicesForLang(langPrefix){
  if(!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix));
}
function resolveVoice(lang){
  const pool = getVoicesForLang(lang);
  if(pool.length === 0) return null;
  const preferredUri = voicePrefs[lang];
  if(preferredUri){
    const found = pool.find(v => v.voiceURI === preferredUri);
    if(found) return found;
  }
  return pool.map(v=>({v,s:scoreVoice(v)})).sort((a,b)=>b.s-a.s)[0].v;
}
function refreshVoiceList(){
  currentVoiceList = getVoicesForLang(language);
  voiceSelect.innerHTML = '';
  if(currentVoiceList.length === 0){
    const opt = document.createElement('option');
    opt.textContent = '(Không tìm thấy giọng đọc cho ngôn ngữ này trên máy)';
    voiceSelect.appendChild(opt);
    voiceSelect.disabled = true;
    voiceNote.textContent = 'Không tìm thấy giọng đọc phù hợp — app sẽ chỉ dùng đèn khi bật Giọng nói.';
    return;
  }
  voiceSelect.disabled = false;
  const scored = currentVoiceList.map(v => ({v, s: scoreVoice(v)})).sort((a,b) => b.s - a.s);
  scored.forEach(({v}) => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    opt.textContent = v.name;
    voiceSelect.appendChild(opt);
  });
  const chosen = resolveVoice(language) || scored[0].v;
  voiceSelect.value = chosen.voiceURI;
  voicePrefs[language] = chosen.voiceURI;
  voiceNote.textContent = language==='vi'
    ? 'Giọng Tiếng Việt mặc định trên điện thoại thường khá "máy". Trên iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt, tải bản "Nâng cao/Premium" để nghe tự nhiên hơn — app sẽ tự nhận giọng mới sau khi tải.'
    : '';
}
if('speechSynthesis' in window){
  refreshVoiceList();
  window.speechSynthesis.onvoiceschanged = refreshVoiceList;
}
voiceSelect.addEventListener('change', ()=>{
  voicePrefs[language] = voiceSelect.value;
  saveReflexSettings();
});

function estimateSpeechMs(text, lang, rate){
  const base = 280;
  const perChar = CJK_CODES.includes(lang) ? 260 : 95;
  return (base + text.length * perChar) / (rate || 1);
}

// ---- language switch ----
const langSelect = document.getElementById('lang-select');
WORLD_LANGS.forEach(l=>{
  const opt = document.createElement('option');
  opt.value = l.code;
  opt.textContent = l.label;
  langSelect.appendChild(opt);
});
langSelect.value = language;
function applyLanguageToUI(){
  refreshVoiceList();
}
langSelect.addEventListener('change', ()=>{
  language = langSelect.value;
  applyLanguageToUI();
  saveReflexSettings();
});

// ---- move list (enable + reorder + add/remove custom shots) ----
function renderDirList(){
  dirListEl.innerHTML = '';
  orderKeys.forEach((key, idx)=>{
    const enabled = enabledSet.has(key);
    const m = movesMap[key];
    if(!m) return;
    const row = document.createElement('div');
    row.className = 'dir-row' + (enabled ? ' enabled' : ' disabled-row');
    row.innerHTML = `
      <div class="chk" data-key="${key}">✓</div>
      <div class="dname">${m.vi}</div>
      <div class="arrows" style="${orderMode==='sequence' ? '' : 'display:none;'}">
        <button data-move="up" data-key="${key}" ${idx===0?'disabled':''}>↑</button>
        <button data-move="down" data-key="${key}" ${idx===orderKeys.length-1?'disabled':''}>↓</button>
      </div>
      <button class="row-icon-btn" data-edit="${key}" title="Sửa tên">✎</button>
      ${m.isCustom ? `<button class="row-icon-btn" data-del="${key}" title="Xoá">✕</button>` : ''}
    `;
    dirListEl.appendChild(row);
  });
  const addRow = document.createElement('div');
  addRow.className = 'dir-row';
  addRow.style.cursor = 'pointer';
  addRow.style.justifyContent = 'center';
  addRow.innerHTML = `<div class="dname" style="text-align:center; color:var(--gold); font-weight:700;">+ Thêm chiêu / cú đánh khác</div>`;
  addRow.addEventListener('click', async ()=>{
    const name = await showPrompt('Tên cú đánh mới (vd: Đập chéo, Giao ngắn, Chặn cầu...)');
    if(!name) return;
    const clean = name.trim();
    if(!clean) return;
    const id = 'custom_' + clean.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'') + '_' + Math.random().toString(36).slice(2,6);
    movesStore.custom[id] = { vi: clean };
    movesStore.order.push(id);
    movesStore.enabled.push(id);
    rebuildMovesMap();
    enabledSet.add(id);
    orderKeys.push(id);
    saveMovesStore();
    renderDirList();
    refreshHint();
  });
  dirListEl.appendChild(addRow);
}
dirListEl.addEventListener('click', async (e)=>{
  const editBtn = e.target.closest('button[data-edit]');
  if(editBtn){
    const key = editBtn.dataset.edit;
    const m = movesMap[key];
    if(!m) return;
    const newName = await showPrompt('Sửa tên cú đánh:', m.vi);
    if(newName === null) return;
    const clean = newName.trim();
    if(!clean) return;
    if(m.isCustom){
      if(movesStore.custom[key]) movesStore.custom[key].vi = clean;
    } else {
      const preset = MOVE_PRESETS.find(p => p.id === key);
      if(preset && preset.vi === clean){
        delete movesStore.overrides[key];
      } else {
        movesStore.overrides[key] = clean;
      }
    }
    rebuildMovesMap();
    saveMovesStore();
    renderDirList();
    return;
  }
  const delBtn = e.target.closest('button[data-del]');
  if(delBtn){
    const key = delBtn.dataset.del;
    const ok = await showConfirm(`Xoá cú đánh "${movesMap[key] ? movesMap[key].vi : key}"?`);
    if(!ok) return;
    delete movesStore.custom[key];
    delete movesStore.overrides[key];
    movesStore.order = movesStore.order.filter(k=>k!==key);
    movesStore.enabled = movesStore.enabled.filter(k=>k!==key);
    orderKeys = orderKeys.filter(k=>k!==key);
    enabledSet.delete(key);
    if(enabledSet.size === 0){
      // never allow zero enabled moves — fall back to a safe default
      enabledSet.add('giua');
      if(!orderKeys.includes('giua')) orderKeys.unshift('giua');
    }
    movesStore.enabled = orderKeys.filter(k=>enabledSet.has(k));
    rebuildMovesMap();
    saveMovesStore();
    renderDirList();
    refreshHint();
    return;
  }
  const chk = e.target.closest('.chk');
  if(chk){
    const key = chk.dataset.key;
    if(enabledSet.has(key)){
      if(enabledSet.size > 1) enabledSet.delete(key);
    } else {
      enabledSet.add(key);
    }
    movesStore.enabled = orderKeys.filter(k=>enabledSet.has(k));
    saveMovesStore();
    renderDirList();
    refreshHint();
    return;
  }
  const moveBtn = e.target.closest('button[data-move]');
  if(moveBtn){
    const key = moveBtn.dataset.key;
    const dir = moveBtn.dataset.move;
    const idx = orderKeys.indexOf(key);
    const swapIdx = dir==='up' ? idx-1 : idx+1;
    if(swapIdx < 0 || swapIdx >= orderKeys.length) return;
    [orderKeys[idx], orderKeys[swapIdx]] = [orderKeys[swapIdx], orderKeys[idx]];
    movesStore.order = [...orderKeys];
    saveMovesStore();
    renderDirList();
  }
});
renderDirList();

document.getElementById('bulk-select-all').addEventListener('click', ()=>{
  orderKeys.forEach(k=>enabledSet.add(k));
  movesStore.enabled = [...orderKeys];
  saveMovesStore();
  renderDirList();
  refreshHint();
});
document.getElementById('bulk-deselect-all').addEventListener('click', async ()=>{
  const ok = await showConfirm('Bỏ chọn tất cả chiêu? Sẽ không thể bắt đầu bài tập cho tới khi chọn lại ít nhất 1 chiêu.');
  if(!ok) return;
  enabledSet.clear();
  movesStore.enabled = [];
  saveMovesStore();
  renderDirList();
  refreshHint();
});
document.getElementById('bulk-delete-custom').addEventListener('click', async ()=>{
  const customIds = orderKeys.filter(k => movesMap[k] && movesMap[k].isCustom);
  if(customIds.length === 0){
    await showAlert('Chưa có chiêu tự thêm nào để xoá.');
    return;
  }
  const ok = await showConfirm(`Xoá toàn bộ ${customIds.length} chiêu tự thêm? Các chiêu mặc định sẽ được giữ nguyên.`);
  if(!ok) return;
  customIds.forEach(id=>{
    delete movesStore.custom[id];
    delete movesStore.overrides[id];
    enabledSet.delete(id);
  });
  movesStore.order = movesStore.order.filter(k=>!customIds.includes(k));
  movesStore.enabled = movesStore.enabled.filter(k=>!customIds.includes(k));
  orderKeys = orderKeys.filter(k=>!customIds.includes(k));
  if(enabledSet.size === 0){
    enabledSet.add('giua');
    if(!orderKeys.includes('giua')) orderKeys.unshift('giua');
    movesStore.enabled = orderKeys.filter(k=>enabledSet.has(k));
  }
  rebuildMovesMap();
  saveMovesStore();
  renderDirList();
  refreshHint();
});

document.getElementById('order-seg').addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  orderMode = btn.dataset.order;
  document.querySelectorAll('#order-seg button').forEach(b=>b.classList.toggle('active', b===btn));
  renderDirList();
  saveReflexSettings();
});
document.querySelectorAll('#order-seg button').forEach(b=>b.classList.toggle('active', b.dataset.order===orderMode));

document.getElementById('mode-seg').addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  mode = btn.dataset.mode;
  document.querySelectorAll('#mode-seg button').forEach(b=>b.classList.toggle('active', b===btn));
  document.getElementById('mode-count-block').style.display = mode==='count' ? 'block':'none';
  document.getElementById('mode-time-block').style.display = mode==='time' ? 'block':'none';
  saveReflexSettings();
});
document.querySelectorAll('#mode-seg button').forEach(b=>b.classList.toggle('active', b.dataset.mode===mode));
document.getElementById('mode-count-block').style.display = mode==='count' ? 'block':'none';
document.getElementById('mode-time-block').style.display = mode==='time' ? 'block':'none';

document.querySelectorAll('.num-row button[data-target]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const input = document.getElementById(btn.dataset.target);
    const floor = input.min !== '' ? parseInt(input.min,10) : 0;
    let v = parseInt(input.value||'0',10) + parseInt(btn.dataset.delta,10);
    if(v < floor) v = floor;
    input.value = v;
    if(input.id === 'rounds' || input.id === 'minutes') saveReflexSettings();
    input.dispatchEvent(new Event('change'));
  });
});
document.getElementById('rounds').addEventListener('change', saveReflexSettings);
document.getElementById('minutes').addEventListener('change', saveReflexSettings);


// ---- speed: extended range, up to very fast ----
function speedRange(level){
  const minAt1=2.4, minAtMax=0.18;
  const maxAt1=3.4, maxAtMax=0.35;
  const t=(level-1)/13;
  const min = minAt1 + (minAtMax-minAt1)*t;
  const max = maxAt1 + (maxAtMax-maxAt1)*t;
  return {min, max};
}
function speedTier(level){
  if(level<=4) return 'Chậm';
  if(level<=8) return 'Vừa';
  if(level<=11) return 'Nhanh';
  return 'Cực nhanh';
}
function updateSpeedLabel(){
  const level = parseInt(speedInput.value,10);
  const {min,max} = speedRange(level);
  speedVal.textContent = `${speedTier(level)} (${min.toFixed(2)}–${max.toFixed(2)}s)`;
}
speedInput.addEventListener('input', updateSpeedLabel);
speedInput.addEventListener('change', saveReflexSettings);
updateSpeedLabel();

function refreshHint(){
  hint.style.display = (voiceOn || lightOn) ? 'none' : 'block';
}
document.getElementById('toggle-voice').addEventListener('click', function(){
  voiceOn = !voiceOn;
  this.classList.toggle('on', voiceOn);
  refreshHint();
  saveReflexSettings();
});
document.getElementById('toggle-light').addEventListener('click', function(){
  lightOn = !lightOn;
  this.classList.toggle('on', lightOn);
  refreshHint();
  saveReflexSettings();
});
document.getElementById('toggle-voice').classList.toggle('on', voiceOn);
document.getElementById('toggle-light').classList.toggle('on', lightOn);


// ---- core drill loop ----
function getEnabledOrder(){
  return orderKeys.filter(k => enabledSet.has(k));
}
function pickDirection(){
  const pool = getEnabledOrder();
  if(pool.length === 0) return { key:'giua', ...getLabelFor('giua', language) };
  let key;
  if(orderMode === 'sequence'){
    seqIndex = (seqIndex + 1) % pool.length;
    key = pool[seqIndex];
  } else {
    do{ key = pool[Math.floor(Math.random()*pool.length)]; } while(key === lastKey && pool.length > 1);
  }
  lastKey = key;
  return { key, ...getLabelFor(key, language) };
}

function clearZones(){
  readout.classList.remove('flash');
  flashOverlay.classList.remove('on');
}

let flashOverlayTimer = null;
function flashScreen(){
  flashOverlay.classList.add('on');
  clearTimeout(flashOverlayTimer);
  flashOverlayTimer = setTimeout(()=>{ flashOverlay.classList.remove('on'); }, 200);
}

function isDrillDone(){
  const totalRounds = parseInt(document.getElementById('rounds').value||'0',10);
  const totalMinutes = parseFloat(document.getElementById('minutes').value||'0');
  const elapsedSec = (Date.now()-startTime)/1000;
  const doneByCount = mode==='count' && roundCount>=totalRounds;
  const doneByTime = mode==='time' && elapsedSec>=totalMinutes*60;
  return doneByCount || doneByTime;
}

function callNext(){
  if(!running) return;
  const d = pickDirection();
  roundCount++;
  statCount.textContent = roundCount;
  readoutText.textContent = d.text;
  readoutText.classList.toggle('jp', CJK_CODES.includes(d.lang));
  readout.classList.add('running');

  let readoutFlashTimer = null;
  const showIndicators = ()=>{
    if(lightOn){
      readout.classList.add('flash');
      flashScreen();
      clearTimeout(readoutFlashTimer);
      readoutFlashTimer = setTimeout(()=>{ readout.classList.remove('flash'); }, 380);
    }
  };

  const proceedAfter = (gapMs)=>{
    if(!running) return;
    if(isDrillDone()){ finishDrill(); return; }
    timeoutId = setTimeout(callNext, Math.max(gapMs, 80));
  };

  const {min,max} = speedRange(parseInt(speedInput.value,10));
  const randomGap = (min + Math.random()*(max-min)) * 1000;

  const itemVoice = ('speechSynthesis' in window) ? resolveVoice(d.lang) : null;
  const canSpeak = voiceOn && 'speechSynthesis' in window && itemVoice;

  if(canSpeak){
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(d.text);
    u.voice = itemVoice;
    u.lang = itemVoice.lang;
    u.rate = CJK_CODES.includes(d.lang) ? 1.0 : 0.95;
    let started = false, settled = false;

    u.onstart = ()=>{ started = true; showIndicators(); };
    u.onend = ()=>{
      if(settled) return; settled = true;
      clearTimeout(voiceEndFallbackTimer);
      proceedAfter(Math.max(randomGap*0.25, 120));
    };
    u.onerror = ()=>{
      if(settled) return; settled = true;
      clearTimeout(voiceEndFallbackTimer);
      if(!started) showIndicators();
      proceedAfter(randomGap);
    };

    window.speechSynthesis.speak(u);

    const estMs = estimateSpeechMs(d.text, d.lang, u.rate);
    voiceEndFallbackTimer = setTimeout(()=>{
      if(settled) return; settled = true;
      if(!started) showIndicators();
      proceedAfter(Math.max(randomGap*0.25, 120));
    }, estMs + 900);
  } else {
    showIndicators();
    proceedAfter(randomGap);
  }
}

function formatTime(sec){
  const m = Math.floor(sec/60).toString().padStart(2,'0');
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}
function tickElapsed(){
  if(!running) return;
  const elapsedSec = (Date.now()-startTime)/1000;
  statTime.textContent = formatTime(elapsedSec);
}

async function startDrill(){
  if(!voiceOn && !lightOn){ refreshHint(); return; }
  if(enabledSet.size === 0){
    await showAlert('Vui lòng chọn ít nhất 1 chiêu trước khi bắt đầu.');
    return;
  }
  running = true;
  roundCount = 0;
  lastKey = null;
  seqIndex = -1;
  statCount.textContent = '0';
  statTime.textContent = '00:00';
  startTime = Date.now();
  startBtn.textContent = 'DỪNG';
  startBtn.classList.add('running');
  readoutText.textContent = uiPhrase('start');
  elapsedTimerId = setInterval(tickElapsed, 250);
  timeoutId = setTimeout(callNext, 700);
}

function endCommon(){
  running = false;
  clearTimeout(timeoutId);
  clearTimeout(voiceEndFallbackTimer);
  clearInterval(elapsedTimerId);
  clearZones();
  readout.classList.remove('running');
  startBtn.textContent = 'BẮT ĐẦU';
  startBtn.classList.remove('running');
  if('speechSynthesis' in window) window.speechSynthesis.cancel();
}
function finishDrill(){
  endCommon();
  readoutText.textContent = uiPhrase('done');
}
function stopDrill(){
  endCommon();
  readoutText.textContent = uiPhrase('ready');
}

startBtn.addEventListener('click', ()=>{
  if(running) stopDrill(); else startDrill();
});

refreshHint();

// =========================================================
// TAB SWITCHING
// =========================================================
const appTitle = document.getElementById('app-title');
document.getElementById('top-tabs').addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const view = btn.dataset.view;
  document.querySelectorAll('#top-tabs button').forEach(b=>b.classList.toggle('active', b===btn));
  document.getElementById('view-reflex').style.display = view==='reflex' ? '' : 'none';
  document.getElementById('view-counter').style.display = view==='counter' ? '' : 'none';
  appTitle.textContent = view==='reflex' ? 'PHẢN XẠ CẦU LÔNG' : 'ĐẾM SỐ LẦN';
  if(view === 'counter'){
    renderChips();
    if(running) stopDrill();
  } else {
    if(typeof autoRunning !== 'undefined' && autoRunning) stopAutoCounter();
  }
});

// =========================================================
// REP COUNTER — Set-based auto counting (vung vợt thuận / trái tay / gập bụng / ...)
// Flow: counts reps at a set tempo -> reaches reps/set -> announces + rests ->
// next set -> ... -> all sets done -> announces completion -> auto-resets to
// Set 1 / 0 reps, ready for the next session.
// =========================================================
const DEFAULT_LABELS = ['Vung vợt thuận', 'Trái tay', 'Gập bụng'];
const STORE_KEY = 'reflex_counter_v1';

const COUNTER_DONE_TEXT = { vi:'Hoàn thành', en:'Done', ja:'完了', ko:'완료', zh:'完成', fr:'Terminé', it:'Completato', es:'Completado', de:'Fertig', pt:'Concluído', ru:'Готово', th:'เสร็จสมบูรณ์', id:'Selesai' };
const SET_DONE_TEXT   = { vi:'Xong set',   en:'Set complete', ja:'セット完了', ko:'세트 완료', zh:'完成一组', fr:'Set terminé', it:'Set completato', es:'Set completado', de:'Satz fertig', pt:'Set concluído', ru:'Сет завершён', th:'จบเซ็ต', id:'Set selesai' };
const REST_TEXT        = { vi:'Nghỉ',       en:'Rest', ja:'休憩', ko:'휴식', zh:'休息', fr:'Repos', it:'Riposo', es:'Descanso', de:'Pause', pt:'Descanso', ru:'Отдых', th:'พัก', id:'Istirahat' };

function loadCounterStore(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      if(parsed && parsed.counts){
        let lang = parsed.lang || 'vi';
        if(lang.indexOf('-') !== -1) lang = lang.split('-')[0]; // migrate old 'vi-VN' style codes
        return Object.assign(
          { setNum:{}, autoSpeed:6, setsTotal:3, repsPerSet:20, restSeconds:20 },
          parsed,
          { lang }
        );
      }
    }
  }catch(e){}
  const initial = {
    counts:{}, setNum:{}, order:[...DEFAULT_LABELS], active: DEFAULT_LABELS[0],
    lang:'vi', autoSpeed:6, setsTotal:3, repsPerSet:20, restSeconds:20
  };
  DEFAULT_LABELS.forEach(l => { initial.counts[l] = 0; initial.setNum[l] = 1; });
  return initial;
}
let counterStore = loadCounterStore();
function saveCounterStore(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(counterStore)); }catch(e){}
}

let counterVoiceOn = true;
let counterVibrateOn = true;
let autoRunning = false;
let autoTimeoutId = null;
let restIntervalId = null;
let restRemaining = 0;
let phase = 'idle'; // idle | counting | resting

const counterChips = document.getElementById('counter-chips');
const counterLabelEl = document.getElementById('counter-label');
const counterNumberEl = document.getElementById('counter-number');
const counterTargetNote = document.getElementById('counter-target-note');
const counterLangSelect = document.getElementById('counter-lang-select');
const counterSpeedInput = document.getElementById('counter-speed');
const counterSpeedVal = document.getElementById('counter-speed-val');
const counterAutoBtn = document.getElementById('counter-auto-btn');
const restBanner = document.getElementById('rest-banner');
const restRemainingEl = document.getElementById('rest-remaining');
const setCurrentEl = document.getElementById('set-current');
const setTotalEl = document.getElementById('set-total');
const setTotalInput = document.getElementById('set-total-input');
const setRepsInput = document.getElementById('set-reps-input');
const setRestInput = document.getElementById('set-rest-input');

function currentRep(){ return counterStore.counts[counterStore.active] || 0; }
function currentSetNum(){ return counterStore.setNum[counterStore.active] || 1; }

function renderChips(){
  counterChips.innerHTML = '';
  counterStore.order.forEach(label=>{
    const chip = document.createElement('div');
    chip.className = 'chip' + (label===counterStore.active ? ' active' : '');
    const setBadge = 'S' + (counterStore.setNum[label] || 1);
    chip.innerHTML = `<span>${label}</span><span class="chip-count">${setBadge}</span>` +
      (DEFAULT_LABELS.includes(label) ? '' : '<span class="chip-del" data-del="'+label+'">✕</span>');
    chip.addEventListener('click', (e)=>{
      if(e.target.closest('.chip-del')) return;
      if(autoRunning) stopAutoCounter();
      counterStore.active = label;
      saveCounterStore();
      renderChips();
      renderCounter();
    });
    counterChips.appendChild(chip);
  });
  const addChip = document.createElement('div');
  addChip.className = 'chip add-chip';
  addChip.textContent = '+ Thêm';
  addChip.addEventListener('click', async ()=>{
    const name = await showPrompt('Tên bài tập mới (vd: Đập cầu, Bật cóc...)');
    if(!name) return;
    const clean = name.trim();
    if(!clean) return;
    if(autoRunning) stopAutoCounter();
    if(!(clean in counterStore.counts)){ counterStore.counts[clean] = 0; counterStore.setNum[clean] = 1; }
    if(!counterStore.order.includes(clean)) counterStore.order.push(clean);
    counterStore.active = clean;
    saveCounterStore();
    renderChips();
    renderCounter();
  });
  counterChips.appendChild(addChip);

  counterChips.querySelectorAll('.chip-del').forEach(delBtn=>{
    delBtn.addEventListener('click', async (e)=>{
      e.stopPropagation();
      const label = delBtn.dataset.del;
      const ok = await showConfirm(`Xoá bài tập "${label}"?`);
      if(!ok) return;
      if(autoRunning) stopAutoCounter();
      delete counterStore.counts[label];
      delete counterStore.setNum[label];
      counterStore.order = counterStore.order.filter(l=>l!==label);
      if(counterStore.active === label){
        counterStore.active = counterStore.order[0] || DEFAULT_LABELS[0];
        if(!(counterStore.active in counterStore.counts)){ counterStore.counts[counterStore.active] = 0; counterStore.setNum[counterStore.active] = 1; }
      }
      saveCounterStore();
      renderChips();
      renderCounter();
    });
  });
}

function renderCounter(){
  counterLabelEl.textContent = counterStore.active;
  counterNumberEl.textContent = currentRep();
  counterTargetNote.textContent = `/ ${counterStore.repsPerSet} lần`;
  setCurrentEl.textContent = currentSetNum();
  setTotalEl.textContent = counterStore.setsTotal;
}

// ---- language select (shared world-language list with Reflex tab) ----
function populateCounterLangSelect(){
  counterLangSelect.innerHTML = '';
  WORLD_LANGS.forEach(l=>{
    const opt = document.createElement('option');
    opt.value = l.code;
    opt.textContent = l.label;
    counterLangSelect.appendChild(opt);
  });
  counterLangSelect.value = counterStore.lang || 'vi';
}
populateCounterLangSelect();
counterLangSelect.addEventListener('change', ()=>{
  counterStore.lang = counterLangSelect.value;
  saveCounterStore();
});

function counterSpeechTag(){
  const v = resolveVoice(counterStore.lang || 'vi');
  if(v) return v;
  return null;
}
function counterFallbackLangTag(){
  const found = WORLD_LANGS.find(l => l.code === (counterStore.lang || 'vi'));
  return found ? found.speech : 'vi-VN';
}
function speakCounterNumber(n){
  if(!counterVoiceOn || !('speechSynthesis' in window)) return;
  const v = counterSpeechTag();
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(n));
  if(v){ u.voice = v; u.lang = v.lang; } else { u.lang = counterFallbackLangTag(); }
  u.rate = 1.1;
  window.speechSynthesis.speak(u);
}
function speakPhrase(map){
  if(!counterVoiceOn || !('speechSynthesis' in window)) return;
  const text = map[counterStore.lang] || map.vi;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = counterSpeechTag();
  if(v){ u.voice = v; u.lang = v.lang; } else { u.lang = counterFallbackLangTag(); }
  window.speechSynthesis.speak(u);
}

function bumpCounterNumber(){
  counterNumberEl.classList.add('bump');
  setTimeout(()=>counterNumberEl.classList.remove('bump'), 90);
}

function incrementRep(){
  const label = counterStore.active;
  counterStore.counts[label] = (counterStore.counts[label]||0) + 1;
  const n = counterStore.counts[label];
  saveCounterStore();
  renderCounter();
  renderChips();
  bumpCounterNumber();
  if(counterVibrateOn && navigator.vibrate) navigator.vibrate(35);
  speakCounterNumber(n);
  return n;
}
function decrementCounter(){
  const label = counterStore.active;
  counterStore.counts[label] = Math.max(0, (counterStore.counts[label]||0) - 1);
  saveCounterStore();
  renderCounter();
  renderChips();
}
async function resetCounter(){
  const label = counterStore.active;
  const ok = await showConfirm(`Đặt lại "${label}" về Set 1 / 0 lần?`);
  if(!ok) return;
  if(autoRunning) stopAutoCounter();
  counterStore.counts[label] = 0;
  counterStore.setNum[label] = 1;
  saveCounterStore();
  renderCounter();
  renderChips();
}

document.getElementById('counter-minus').addEventListener('click', decrementCounter);
document.getElementById('counter-reset').addEventListener('click', resetCounter);

document.getElementById('toggle-counter-voice').addEventListener('click', function(){
  counterVoiceOn = !counterVoiceOn;
  this.classList.toggle('on', counterVoiceOn);
});
document.getElementById('toggle-counter-vibrate').addEventListener('click', function(){
  counterVibrateOn = !counterVibrateOn;
  this.classList.toggle('on', counterVibrateOn);
});

// ---- set configuration (sets / reps-per-set / rest) ----
setTotalInput.value = counterStore.setsTotal;
setRepsInput.value = counterStore.repsPerSet;
setRestInput.value = counterStore.restSeconds;

function saveSetConfigFrom(input, field, min){
  const v = Math.max(min, parseInt(input.value||String(min),10) || min);
  input.value = v;
  counterStore[field] = v;
  saveCounterStore();
  renderCounter();
}
setTotalInput.addEventListener('change', ()=>saveSetConfigFrom(setTotalInput, 'setsTotal', 1));
setRepsInput.addEventListener('change', ()=>saveSetConfigFrom(setRepsInput, 'repsPerSet', 1));
setRestInput.addEventListener('change', ()=>saveSetConfigFrom(setRestInput, 'restSeconds', 0));

// ---- speed ----
function counterSpeedSeconds(level){
  const at1=2.2, at14=0.3;
  const t=(level-1)/13;
  return at1 + (at14-at1)*t;
}
function updateCounterSpeedLabel(){
  const level = parseInt(counterSpeedInput.value,10);
  const sec = counterSpeedSeconds(level);
  counterSpeedVal.textContent = `${sec.toFixed(2)}s/lần`;
}
counterSpeedInput.value = counterStore.autoSpeed || 6;
updateCounterSpeedLabel();
counterSpeedInput.addEventListener('input', ()=>{
  updateCounterSpeedLabel();
  counterStore.autoSpeed = parseInt(counterSpeedInput.value,10);
  saveCounterStore();
});

// ---- set/rest state machine ----
function showRestBanner(seconds){
  restBanner.style.display = '';
  restRemainingEl.textContent = seconds;
}
function hideRestBanner(){
  restBanner.style.display = 'none';
}
function clearRestPhase(){
  clearInterval(restIntervalId);
  restIntervalId = null;
  hideRestBanner();
}

function scheduleNextTick(quick){
  if(!autoRunning) return;
  const level = parseInt(counterSpeedInput.value,10);
  const wait = quick ? 600 : counterSpeedSeconds(level) * 1000;
  autoTimeoutId = setTimeout(autoTick, wait);
}

function startRestPhase(){
  phase = 'resting';
  restRemaining = counterStore.restSeconds;
  if(restRemaining <= 0){
    phase = 'counting';
    scheduleNextTick(true);
    return;
  }
  showRestBanner(restRemaining);
  speakPhrase(REST_TEXT);
  restIntervalId = setInterval(()=>{
    restRemaining--;
    if(restRemaining <= 0){
      clearInterval(restIntervalId);
      restIntervalId = null;
      hideRestBanner();
      if(!autoRunning) return;
      phase = 'counting';
      scheduleNextTick(true);
    } else {
      restRemainingEl.textContent = restRemaining;
    }
  }, 1000);
}

function onSetComplete(){
  const label = counterStore.active;
  const setNum = currentSetNum();
  const totalSets = counterStore.setsTotal;
  flashScreen();
  if(counterVibrateOn && navigator.vibrate) navigator.vibrate([60,40,60]);

  if(setNum >= totalSets){
    // all sets finished — announce, then auto-reset for the next session
    speakPhrase(COUNTER_DONE_TEXT);
    phase = 'idle';
    setTimeout(()=>{
      counterStore.counts[label] = 0;
      counterStore.setNum[label] = 1;
      saveCounterStore();
      renderCounter();
      renderChips();
      stopAutoCounter();
    }, 1400);
  } else {
    speakPhrase(SET_DONE_TEXT);
    counterStore.setNum[label] = setNum + 1;
    counterStore.counts[label] = 0;
    saveCounterStore();
    renderCounter();
    renderChips();
    startRestPhase();
  }
}

function autoTick(){
  if(!autoRunning || phase !== 'counting') return;
  const n = incrementRep();
  if(n >= counterStore.repsPerSet){
    onSetComplete();
    return;
  }
  scheduleNextTick(false);
}

function startAutoCounter(){
  autoRunning = true;
  phase = 'counting';
  counterAutoBtn.textContent = 'DỪNG';
  counterAutoBtn.classList.add('running');
  scheduleNextTick(false);
}
function stopAutoCounter(){
  autoRunning = false;
  phase = 'idle';
  clearTimeout(autoTimeoutId);
  clearRestPhase();
  counterAutoBtn.textContent = 'BẮT ĐẦU';
  counterAutoBtn.classList.remove('running');
}
counterAutoBtn.addEventListener('click', ()=>{
  if(autoRunning) stopAutoCounter(); else startAutoCounter();
});

renderChips();
renderCounter();
