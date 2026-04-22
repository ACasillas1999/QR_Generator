<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QR Studio — Generador Profesional de Códigos QR</title>
  <meta name="description" content="Genera códigos QR personalizados a partir de texto, URLs o datos. Historial completo, descarga instantánea y diseño moderno." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>

<!-- Background orbs -->
<div class="bg-orb orb-1"></div>
<div class="bg-orb orb-2"></div>
<div class="bg-orb orb-3"></div>

<!-- Header -->
<header class="header">
  <div class="header-inner">
    <div class="logo">
      <div class="logo-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="3" height="3" rx="0.5"/>
          <rect x="18" y="14" width="3" height="3" rx="0.5"/>
          <rect x="14" y="18" width="3" height="3" rx="0.5"/>
          <rect x="18" y="18" width="3" height="3" rx="0.5"/>
        </svg>
      </div>
      <span class="logo-text">QR <strong>Studio</strong></span>
    </div>
    <nav class="nav-tabs">
      <button class="nav-tab active" data-tab="generator" id="tab-generator">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
        Generar
      </button>
      <button class="nav-tab" data-tab="history" id="tab-history">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>
        Historial
      </button>
    </nav>
    <div class="header-stats" id="header-stats">
      <span id="stat-total">0 QRs</span>
    </div>
  </div>
</header>

<!-- MAIN -->
<main class="main">

  <!-- ===== GENERATOR TAB ===== -->
  <section class="tab-panel active" id="panel-generator">
    <div class="generator-layout">

      <!-- Left: Form -->
      <div class="form-card card">
        <div class="card-header">
          <h1>Crear Código QR</h1>
          <p>Convierte cualquier texto, URL o dato en un código QR personalizado</p>
        </div>

        <form id="qr-form" autocomplete="off">
          <!-- Type selector -->
          <div class="field-group">
            <label class="field-label">Tipo de contenido</label>
            <div class="type-selector" id="type-selector">
              <button type="button" class="type-btn active" data-type="text">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h10M4 18h7"/></svg>
                Texto
              </button>
              <button type="button" class="type-btn" data-type="url">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                URL
              </button>
              <button type="button" class="type-btn" data-type="email">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                Email
              </button>
              <button type="button" class="type-btn" data-type="phone">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.39 2 2 0 0 1 3.58 1.18h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.06 6.06l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                Teléfono
              </button>
              <button type="button" class="type-btn" data-type="wifi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>
                WiFi
              </button>
              <button type="button" class="type-btn" data-type="vcard">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 3v4M8 3v4M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>
                vCard
              </button>
            </div>
          </div>

          <!-- Dynamic content fields -->
          <div id="dynamic-fields"></div>

          <!-- Title -->
          <div class="field-group">
            <label class="field-label" for="qr-title">Nombre / Etiqueta</label>
            <input class="field-input" type="text" id="qr-title" placeholder="Ej. Sitio web de la empresa…" maxlength="80" />
          </div>

          <!-- Customization -->
          <div class="customization-grid">
            <div class="field-group">
              <label class="field-label" for="qr-color">Color del QR</label>
              <div class="color-wrapper">
                <input type="color" id="qr-color" value="#0f172a" />
                <span id="qr-color-hex">#0f172a</span>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="qr-bg">Color de fondo</label>
              <div class="color-wrapper">
                <input type="color" id="qr-bg" value="#ffffff" />
                <span id="qr-bg-hex">#ffffff</span>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="qr-size">Tamaño: <span id="size-value">300</span>px</label>
              <input type="range" id="qr-size" min="100" max="600" value="300" step="10" class="range-input" />
            </div>
            <div class="field-group">
              <label class="field-label" for="qr-ecl">Corrección de errores</label>
              <select class="field-input field-select" id="qr-ecl">
                <option value="L">L — Baja (7%)</option>
                <option value="M" selected>M — Media (15%)</option>
                <option value="Q">Q — Alta (25%)</option>
                <option value="H">H — Máxima (30%)</option>
              </select>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-ghost" id="btn-reset">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
              Limpiar
            </button>
            <button type="submit" class="btn btn-primary" id="btn-generate">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/></svg>
              Generar QR
            </button>
          </div>
        </form>
      </div>

      <!-- Right: Preview -->
      <div class="preview-card card">
        <div class="card-header">
          <h2>Vista previa</h2>
          <p id="preview-label">Rellena el formulario para generar tu código QR</p>
        </div>

        <div class="qr-preview-area" id="qr-preview-area">
          <div class="qr-placeholder" id="qr-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/><rect x="18" y="14" width="3" height="3"/><rect x="14" y="18" width="3" height="3"/><rect x="18" y="18" width="3" height="3"/></svg>
            <span>Tu QR aparecerá aquí</span>
          </div>
          <canvas id="qr-canvas" style="display:none;"></canvas>
        </div>

        <div class="preview-actions" id="preview-actions" style="display:none;">
          <button class="btn btn-outline btn-sm" id="btn-copy-svg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copiar
          </button>
          <button class="btn btn-outline btn-sm" id="btn-download-png">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
            PNG
          </button>
          <button class="btn btn-outline btn-sm" id="btn-download-svg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
            SVG
          </button>
          <button class="btn btn-primary btn-sm" id="btn-save">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>
            Guardar
          </button>
        </div>

        <!-- QR Content info -->
        <div class="qr-info" id="qr-info" style="display:none;">
          <div class="qr-info-item">
            <span class="qr-info-label">Contenido</span>
            <span class="qr-info-value" id="info-content">—</span>
          </div>
          <div class="qr-info-item">
            <span class="qr-info-label">Caracteres</span>
            <span class="qr-info-value" id="info-chars">—</span>
          </div>
          <div class="qr-info-item">
            <span class="qr-info-label">Tipo</span>
            <span class="qr-info-value" id="info-type">—</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ===== HISTORY TAB ===== -->
  <section class="tab-panel" id="panel-history">

    <!-- Stats bar -->
    <div class="stats-row" id="stats-row">
      <div class="stat-card">
        <div class="stat-value" id="st-total">0</div>
        <div class="stat-label">Total generados</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" id="st-today">0</div>
        <div class="stat-label">Hoy</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" id="st-week">0</div>
        <div class="stat-label">Esta semana</div>
      </div>
      <div class="stat-card" id="st-type-card">
        <div class="stat-value" id="st-top-type">—</div>
        <div class="stat-label">Tipo más usado</div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="history-toolbar card">
      <div class="search-wrapper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input class="search-input" type="text" id="search-input" placeholder="Buscar por nombre o contenido…" />
        <button class="search-clear" id="search-clear" style="display:none;">×</button>
      </div>
      <div class="filter-pills" id="filter-pills">
        <button class="pill active" data-type="">Todos</button>
        <button class="pill" data-type="text">Texto</button>
        <button class="pill" data-type="url">URL</button>
        <button class="pill" data-type="email">Email</button>
        <button class="pill" data-type="phone">Teléfono</button>
        <button class="pill" data-type="wifi">WiFi</button>
        <button class="pill" data-type="vcard">vCard</button>
      </div>
      <button class="btn btn-danger btn-sm" id="btn-clear-all" title="Eliminar todo el historial">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        Limpiar todo
      </button>
    </div>

    <!-- Grid -->
    <div class="history-grid" id="history-grid"></div>

    <!-- Empty state -->
    <div class="empty-state" id="empty-state" style="display:none;">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h7M14 18h7M14 22h7"/></svg>
      </div>
      <h3>No hay códigos QR</h3>
      <p id="empty-msg">Genera tu primer código QR para verlo aquí</p>
      <button class="btn btn-primary" onclick="switchTab('generator')">
        Crear primer QR
      </button>
    </div>

    <!-- Load more -->
    <div class="load-more-wrapper" id="load-more-wrapper" style="display:none;">
      <button class="btn btn-ghost" id="btn-load-more">Cargar más</button>
    </div>
  </section>

</main>

<!-- ===== MODAL: QR Detail ===== -->
<div class="modal-overlay" id="modal-overlay" style="display:none;">
  <div class="modal card" id="modal">
    <button class="modal-close" id="modal-close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
    <div class="modal-body">
      <div class="modal-qr-area">
        <canvas id="modal-canvas"></canvas>
      </div>
      <div class="modal-info">
        <h3 id="modal-title">—</h3>
        <div class="modal-meta">
          <span class="badge" id="modal-type">—</span>
          <span class="modal-date" id="modal-date">—</span>
        </div>
        <div class="modal-content-box">
          <label>Contenido</label>
          <pre id="modal-content">—</pre>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" id="modal-btn-png">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
            Descargar PNG
          </button>
          <button class="btn btn-outline" id="modal-btn-svg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
            Descargar SVG
          </button>
          <button class="btn btn-outline" id="modal-btn-regen">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            Editar / Regen.
          </button>
          <button class="btn btn-danger" id="modal-btn-delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14H6L5 6"/></svg>
            Eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Toast -->
<div class="toast-container" id="toast-container"></div>

<!-- Scripts -->
<script src="qrcode.min.js"></script>
<script src="app.js"></script>
</body>
</html>
