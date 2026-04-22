/* =========================================================
   QR Studio — Main Application Script
   ========================================================= */

const API = 'api.php';

// ---- State ----
let currentType    = 'text';
let currentContent = '';
let qrData = null;            // last generated QR params
let modalItem = null;         // item shown in modal
let historyOffset = 0;
let historyTotal  = 0;
const LIMIT = 24;
let filterType   = '';
let filterSearch = '';

// ---- DOM ----
const $ = id => document.getElementById(id);
const qrCanvas     = $('qr-canvas');
const qrPlaceholder= $('qr-placeholder');
const previewActions=$('preview-actions');
const qrInfo       = $('qr-info');
const historyGrid  = $('history-grid');
const emptyState   = $('empty-state');
const loadMoreWrap = $('load-more-wrapper');
const modalOverlay = $('modal-overlay');
const modalCanvas  = $('modal-canvas');

// ---- Type field templates ----
const FIELD_TEMPLATES = {
  text: `
    <div class="field-group">
      <label class="field-label" for="f-text">Texto</label>
      <textarea class="field-input" id="f-text" placeholder="Escribe cualquier texto…" rows="4"></textarea>
    </div>`,

  url: `
    <div class="field-group">
      <label class="field-label" for="f-url">URL / Enlace</label>
      <input class="field-input" type="url" id="f-url" placeholder="https://ejemplo.com" />
    </div>`,

  email: `
    <div class="field-group">
      <label class="field-label" for="f-email">Dirección de Email</label>
      <input class="field-input" type="email" id="f-email" placeholder="correo@ejemplo.com" />
    </div>
    <div class="field-group">
      <label class="field-label" for="f-subject">Asunto (opcional)</label>
      <input class="field-input" type="text" id="f-subject" placeholder="Asunto del correo" />
    </div>
    <div class="field-group">
      <label class="field-label" for="f-body">Mensaje (opcional)</label>
      <textarea class="field-input" id="f-body" placeholder="Cuerpo del mensaje" rows="3"></textarea>
    </div>`,

  phone: `
    <div class="field-group">
      <label class="field-label" for="f-phone">Número de teléfono</label>
      <input class="field-input" type="tel" id="f-phone" placeholder="+52 55 1234 5678" />
    </div>`,

  wifi: `
    <div class="field-group">
      <label class="field-label" for="f-ssid">Nombre de red (SSID)</label>
      <input class="field-input" type="text" id="f-ssid" placeholder="MiRedWiFi" />
    </div>
    <div class="sub-fields">
      <div class="field-group">
        <label class="field-label" for="f-wifi-pass">Contraseña</label>
        <input class="field-input" type="text" id="f-wifi-pass" placeholder="contraseña123" />
      </div>
      <div class="field-group">
        <label class="field-label" for="f-wifi-enc">Cifrado</label>
        <select class="field-input field-select" id="f-wifi-enc">
          <option value="WPA">WPA/WPA2</option>
          <option value="WEP">WEP</option>
          <option value="nopass">Sin contraseña</option>
        </select>
      </div>
    </div>`,

  vcard: `
    <div class="sub-fields">
      <div class="field-group">
        <label class="field-label" for="f-vfname">Nombre</label>
        <input class="field-input" type="text" id="f-vfname" placeholder="Juan" />
      </div>
      <div class="field-group">
        <label class="field-label" for="f-vlname">Apellido</label>
        <input class="field-input" type="text" id="f-vlname" placeholder="García" />
      </div>
    </div>
    <div class="sub-fields">
      <div class="field-group">
        <label class="field-label" for="f-vphone">Teléfono</label>
        <input class="field-input" type="tel" id="f-vphone" placeholder="+52 55 1234 5678" />
      </div>
      <div class="field-group">
        <label class="field-label" for="f-vemail">Email</label>
        <input class="field-input" type="email" id="f-vemail" placeholder="correo@ejemplo.com" />
      </div>
    </div>
    <div class="sub-fields">
      <div class="field-group">
        <label class="field-label" for="f-vorg">Empresa</label>
        <input class="field-input" type="text" id="f-vorg" placeholder="Mi Empresa S.A." />
      </div>
      <div class="field-group">
        <label class="field-label" for="f-vweb">Sitio web</label>
        <input class="field-input" type="url" id="f-vweb" placeholder="https://miempresa.com" />
      </div>
    </div>`
};

// ---- Build content string from fields ----
function buildContent(type) {
  switch (type) {
    case 'text':  return ($('f-text')  || {value:''}).value.trim();
    case 'url':   return ($('f-url')   || {value:''}).value.trim();
    case 'phone': return 'tel:' + ($('f-phone') || {value:''}).value.trim();
    case 'email': {
      const em = ($('f-email')   || {value:''}).value.trim();
      const su = ($('f-subject') || {value:''}).value.trim();
      const bo = ($('f-body')    || {value:''}).value.trim();
      let s = 'mailto:' + em;
      const params = [];
      if (su) params.push('subject=' + encodeURIComponent(su));
      if (bo) params.push('body=' + encodeURIComponent(bo));
      if (params.length) s += '?' + params.join('&');
      return s;
    }
    case 'wifi': {
      const ssid = ($('f-ssid')     || {value:''}).value.trim();
      const pass = ($('f-wifi-pass')|| {value:''}).value.trim();
      const enc  = ($('f-wifi-enc') || {value:'WPA'}).value;
      return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
    }
    case 'vcard': {
      const fn = ($('f-vfname') || {value:''}).value.trim();
      const ln = ($('f-vlname') || {value:''}).value.trim();
      const ph = ($('f-vphone') || {value:''}).value.trim();
      const em = ($('f-vemail') || {value:''}).value.trim();
      const og = ($('f-vorg')   || {value:''}).value.trim();
      const wb = ($('f-vweb')   || {value:''}).value.trim();
      return `BEGIN:VCARD\nVERSION:3.0\nN:${ln};${fn}\nFN:${fn} ${ln}\nTEL:${ph}\nEMAIL:${em}\nORG:${og}\nURL:${wb}\nEND:VCARD`;
    }
    default: return '';
  }
}

// ---- Type label ----
const TYPE_LABELS = { text:'Texto', url:'URL', email:'Email', phone:'Teléfono', wifi:'WiFi', vcard:'vCard' };

// ---- Init ----
function init() {
  renderTypeFields('text');
  loadStats();
  setupListeners();
}

// ---- Render dynamic fields ----
function renderTypeFields(type) {
  $('dynamic-fields').innerHTML = FIELD_TEMPLATES[type] || '';
}

// ---- Listeners ----
function setupListeners() {
  // Tab switching
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Type selector
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentType = btn.dataset.type;
      renderTypeFields(currentType);
    });
  });

  // Color pickers
  $('qr-color').addEventListener('input', e => $('qr-color-hex').textContent = e.target.value);
  $('qr-bg').addEventListener('input',    e => $('qr-bg-hex').textContent    = e.target.value);

  // Size range
  $('qr-size').addEventListener('input', e => $('size-value').textContent = e.target.value);

  // Form submit
  $('qr-form').addEventListener('submit', e => { e.preventDefault(); generateQR(); });

  // Reset
  $('btn-reset').addEventListener('click', resetForm);

  // Preview action buttons
  $('btn-copy-svg').addEventListener('click', copyQR);
  $('btn-download-png').addEventListener('click', () => downloadCanvas(qrCanvas, 'qr-code.png'));
  $('btn-download-svg').addEventListener('click', () => downloadSVG(qrCanvas, 'qr-code.svg'));
  $('btn-save').addEventListener('click', saveQR);

  // History search & filter
  $('search-input').addEventListener('input', debounce(e => {
    filterSearch = e.target.value.trim();
    $('search-clear').style.display = filterSearch ? 'block' : 'none';
    reloadHistory();
  }, 300));
  $('search-clear').addEventListener('click', () => {
    $('search-input').value = '';
    filterSearch = '';
    $('search-clear').style.display = 'none';
    reloadHistory();
  });

  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      filterType = pill.dataset.type;
      reloadHistory();
    });
  });

  $('btn-clear-all').addEventListener('click', clearAll);
  $('btn-load-more').addEventListener('click', loadHistory);

  // Modal
  $('modal-close').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
  $('modal-btn-png').addEventListener('click', () => downloadCanvas(modalCanvas, 'qr-code.png'));
  $('modal-btn-svg').addEventListener('click', () => downloadSVG(modalCanvas, 'qr-code.svg'));
  $('modal-btn-delete').addEventListener('click', () => deleteItem(modalItem.id));
  $('modal-btn-regen').addEventListener('click', regenFromModal);

  // Keyboard
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

// ---- Tab switching ----
function switchTab(tab) {
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tab}`));
  if (tab === 'history') {
    reloadHistory();
    loadStats();
  }
}

// ---- Generate QR ----
async function generateQR() {
  const content = buildContent(currentType);
  if (!content || content === 'tel:') {
    toast('Escribe el contenido para generar el QR', 'error'); return;
  }

  const color   = $('qr-color').value;
  const bgColor = $('qr-bg').value;
  const size    = parseInt($('qr-size').value);
  const ecl     = $('qr-ecl').value;

  try {
    await QRCode.toCanvas(qrCanvas, content, {
      width: size,
      color: { dark: color, light: bgColor },
      errorCorrectionLevel: ecl,
      margin: 2,
    });

    qrPlaceholder.style.display = 'none';
    qrCanvas.style.display = 'block';
    previewActions.style.display = 'flex';
    qrInfo.style.display = 'grid';

    $('preview-label').textContent = TYPE_LABELS[currentType] + ' · ' + content.length + ' chars';
    $('info-content').textContent = content.length > 30 ? content.substring(0, 30) + '…' : content;
    $('info-chars').textContent   = content.length;
    $('info-type').textContent    = TYPE_LABELS[currentType];

    currentContent = content;
    qrData = { content, type: currentType, color, bgColor, size, ecl };

  } catch (err) {
    toast('Error al generar QR: ' + err.message, 'error');
    console.error(err);
  }
}

// ---- Save QR to history ----
async function saveQR() {
  if (!qrData) { toast('Primero genera un código QR', 'error'); return; }

  const title = $('qr-title').value.trim() || qrData.content.substring(0, 50);

  const btn = $('btn-save');
  btn.disabled = true;
  btn.innerHTML = '<svg class="spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> Guardando…';

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content:  qrData.content,
        type:     qrData.type,
        color:    qrData.color,
        bg_color: qrData.bgColor,
        size:     qrData.size,
      })
    });
    const data = await res.json();
    if (data.success) {
      toast('Código QR guardado en el historial ✓', 'success');
      loadStats();
    } else {
      toast(data.error || 'Error al guardar', 'error');
    }
  } catch (e) {
    toast('Error de conexión: ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg> Guardar';
  }
}

// ---- Load Stats ----
async function loadStats() {
  try {
    const res = await fetch(`${API}?action=stats`);
    const data = await res.json();
    if (!data.success) return;

    $('stat-total').textContent = $('st-total').textContent = data.total;
    $('st-today').textContent   = data.today;
    $('st-week').textContent    = data.this_week;
    $('stat-total').textContent = data.total + (data.total === 1 ? ' QR' : ' QRs');

    if (data.by_type && data.by_type.length) {
      const top = data.by_type.sort((a,b) => b.count - a.count)[0];
      $('st-top-type').textContent = TYPE_LABELS[top.type] || top.type;
    }
  } catch(e) { /* silent */ }
}

// ---- Load History ----
async function loadHistory() {
  const params = new URLSearchParams({
    action: 'history',
    limit:  LIMIT,
    offset: historyOffset,
  });
  if (filterSearch) params.set('search', filterSearch);
  if (filterType)   params.set('type', filterType);

  try {
    const res  = await fetch(`${API}?${params}`);
    const data = await res.json();
    if (!data.success) return;

    historyTotal = data.total;

    if (historyOffset === 0) historyGrid.innerHTML = '';

    if (data.data.length === 0 && historyOffset === 0) {
      emptyState.style.display = 'block';
      historyGrid.style.display = 'none';
      $('empty-msg').textContent = filterSearch || filterType
        ? 'No se encontraron QRs con esos criterios'
        : 'Genera tu primer código QR para verlo aquí';
      loadMoreWrap.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    historyGrid.style.display = 'grid';

    data.data.forEach((item, i) => {
      const card = createHistoryCard(item, i);
      historyGrid.appendChild(card);
      // Render mini QR
      setTimeout(() => renderMiniQR(item, card.querySelector('canvas')), 50);
    });

    historyOffset += data.data.length;
    const hasMore = historyOffset < historyTotal;
    loadMoreWrap.style.display = hasMore ? 'block' : 'none';

  } catch(e) { toast('Error cargando historial: ' + e.message, 'error'); }
}

function reloadHistory() {
  historyOffset = 0;
  loadHistory();
}

// ---- Create history card ----
function createHistoryCard(item, idx) {
  const div = document.createElement('div');
  div.className = 'history-item';
  div.style.animationDelay = (idx % LIMIT * 30) + 'ms';

  const date = formatDate(item.created_at);
  const badge = `<span class="badge badge-${item.type}">${TYPE_LABELS[item.type] || item.type}</span>`;

  div.innerHTML = `
    <div class="history-item-qr">
      <canvas id="mini-${item.id}" width="120" height="120"></canvas>
    </div>
    <div class="history-item-body">
      <div class="history-item-title">${escHtml(item.title)}</div>
      <div class="history-item-content">${escHtml(item.content)}</div>
      <div class="history-item-footer">
        ${badge}
        <span class="history-item-date">${date}</span>
        <button class="history-item-del" data-id="${item.id}" title="Eliminar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3,6 5,6 21,6"/>
            <path d="M19 6l-1 14H6L5 6"/>
          </svg>
        </button>
      </div>
    </div>`;

  div.querySelector('.history-item-del').addEventListener('click', e => {
    e.stopPropagation();
    deleteItem(item.id);
  });
  div.addEventListener('click', () => openModal(item));
  return div;
}

// ---- Render mini QR on canvas ----
async function renderMiniQR(item, canvas) {
  if (!canvas) return;
  try {
    await QRCode.toCanvas(canvas, item.content, {
      width: 120,
      color: { dark: item.color || '#000000', light: item.bg_color || '#ffffff' },
      errorCorrectionLevel: 'M',
      margin: 1,
    });
  } catch(e) { /* silent */ }
}

// ---- Modal ----
async function openModal(item) {
  modalItem = item;
  $('modal-title').textContent   = item.title;
  $('modal-content').textContent = item.content;
  $('modal-date').textContent    = formatDate(item.created_at);
  $('modal-type').className      = `badge badge-${item.type}`;
  $('modal-type').textContent    = TYPE_LABELS[item.type] || item.type;

  const size = Math.max(240, Math.min(item.size || 300, 320));
  modalCanvas.width  = size;
  modalCanvas.height = size;

  try {
    await QRCode.toCanvas(modalCanvas, item.content, {
      width: size,
      color: { dark: item.color || '#000000', light: item.bg_color || '#ffffff' },
      errorCorrectionLevel: 'M',
      margin: 2,
    });
  } catch(e) {/* silent */}

  modalOverlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.style.display = 'none';
  document.body.style.overflow = '';
  modalItem = null;
}

// ---- Delete item ----
async function deleteItem(id) {
  if (!confirm('¿Eliminar este código QR?')) return;
  try {
    await fetch(`${API}?action=delete&id=${id}`, { method: 'DELETE' });
    toast('Código QR eliminado', 'info');
    closeModal();
    reloadHistory();
    loadStats();
  } catch(e) { toast('Error al eliminar', 'error'); }
}

// ---- Clear all ----
async function clearAll() {
  if (!confirm('¿Eliminar TODO el historial de QRs? Esta acción no se puede deshacer.')) return;
  try {
    await fetch(`${API}?action=delete`, { method: 'DELETE' });
    toast('Historial eliminado', 'info');
    reloadHistory();
    loadStats();
  } catch(e) { toast('Error al limpiar', 'error'); }
}

// ---- Regen from modal ----
function regenFromModal() {
  if (!modalItem) return;
  const item = modalItem;
  closeModal();
  switchTab('generator');

  // Set type
  currentType = item.type;
  document.querySelectorAll('.type-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.type === item.type);
  });
  renderTypeFields(item.type);

  // Fill first text field
  setTimeout(() => {
    const first = $('dynamic-fields').querySelector('input, textarea');
    if (first) {
      // For simple types, put the raw content; for complex ones, put full content
      if (item.type === 'url') first.value = item.content;
      else if (item.type === 'phone') first.value = item.content.replace('tel:', '');
      else first.value = item.content;
    }
    $('qr-title').value  = item.title;
    $('qr-color').value  = item.color || '#000000';
    $('qr-bg').value     = item.bg_color || '#ffffff';
    $('qr-color-hex').textContent = item.color || '#000000';
    $('qr-bg-hex').textContent    = item.bg_color || '#ffffff';
    if (item.size) {
      $('qr-size').value = item.size;
      $('size-value').textContent = item.size;
    }
  }, 100);
}

// ---- Download helpers ----
function downloadCanvas(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function downloadSVG(canvas, filename) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('xmlns', svgNS);
  svg.setAttribute('width',  canvas.width);
  svg.setAttribute('height', canvas.height);
  const img = document.createElementNS(svgNS, 'image');
  img.setAttribute('href',   canvas.toDataURL('image/png'));
  img.setAttribute('width',  canvas.width);
  img.setAttribute('height', canvas.height);
  svg.appendChild(img);
  const blob = new Blob(['<?xml version="1.0"?>' + svg.outerHTML], { type: 'image/svg+xml' });
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  link.click();
}

async function copyQR() {
  try {
    qrCanvas.toBlob(async blob => {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('QR copiado al portapapeles ✓', 'success');
    });
  } catch(e) {
    toast('No se pudo copiar (usa PNG en su lugar)', 'error');
  }
}

// ---- Reset form ----
function resetForm() {
  document.querySelectorAll('.type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === 'text'));
  currentType = 'text';
  renderTypeFields('text');
  $('qr-title').value = '';
  $('qr-color').value = '#0f172a';
  $('qr-bg').value    = '#ffffff';
  $('qr-color-hex').textContent = '#0f172a';
  $('qr-bg-hex').textContent    = '#ffffff';
  $('qr-size').value  = '300';
  $('size-value').textContent   = '300';
  $('qr-ecl').value   = 'M';

  qrPlaceholder.style.display = 'flex';
  qrCanvas.style.display      = 'none';
  previewActions.style.display = 'none';
  qrInfo.style.display         = 'none';
  $('preview-label').textContent = 'Rellena el formulario para generar tu código QR';
  qrData = null;
}

// ---- Helpers ----
function formatDate(dt) {
  if (!dt) return '—';
  const d = new Date(dt.replace(' ', 'T') + (dt.includes('T') ? '' : 'Z'));
  return d.toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function escHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

// ---- Toast ----
function toast(msg, type='info') {
  const icons = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>',
    error:   '<svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    info:    '<svg viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = (icons[type] || icons.info) + `<span>${msg}</span>`;
  $('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---- Start ----
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
