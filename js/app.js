/**
 * app.js — Bootstrap Aplikasi, Theme Manager, Modal, Toast, Chunked Upload 5MB
 */
(function () {
  window.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  window.rp = function (n) {
    return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  };

  window.toast = function (msg, type) {
    var wrap = document.getElementById('toast-wrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, 3400);
  };

  window.showModal = function (title, bodyHtml, isLg) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-bg" role="dialog" aria-modal="true">' +
      '  <div class="modal-box ' + (isLg ? 'modal-lg' : '') + '">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid var(--border);padding-bottom:12px">' +
      '      <h3 style="margin:0;font-size:1.1rem;font-weight:700">' + window.esc(title) + '</h3>' +
      '      <button class="btn btn-ghost btn-sm" id="modal-close-x" aria-label="Tutup">✕</button>' +
      '    </div>' +
      '    <div>' + bodyHtml + '</div>' +
      '  </div>' +
      '</div>';
    document.getElementById('modal-close-x').onclick = window.closeModal;
    document.getElementById('modal-bg').onclick = function (e) {
      if (e.target.id === 'modal-bg') window.closeModal();
    };
  };

  window.closeModal = function () {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  };

  window.copyText = function (txt) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () {
        window.toast('Disalin: ' + txt, 'ok');
      });
    } else {
      window.toast('Nomor: ' + txt, 'ok');
    }
  };

  // Chunked Upload 5 MB sesuai PRD §8.1
  window.uploadFileChunked = async function (file, folderKey) {
    if (!file) return '';
    if (file.size > 50 * 1024 * 1024) throw new Error('Ukuran berkas maksimal 50 MB.');
    if (window.API.isMock()) {
      return 'https://drive.google.com/file/d/DEMO_' + encodeURIComponent(file.name) + '/view';
    }
    var buf = await file.arrayBuffer();
    var bytes = new Uint8Array(buf);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin);
    var CHUNK_SZ = 5 * 1024 * 1024;
    var total = Math.max(1, Math.ceil(b64.length / CHUNK_SZ));
    var uploadId = 'UP-' + Date.now();
    for (var c = 0; c < total; c++) {
      await window.T('uploadChunk', {
        uploadId: uploadId, chunkIndex: c, chunkData: b64.substr(c * CHUNK_SZ, CHUNK_SZ)
      });
    }
    var fin = await window.T('finalizeMergeChunks', {
      uploadId: uploadId, totalChunks: total, fileName: file.name, mimeType: file.type, folderKey: folderKey
    });
    return fin.file_path || '';
  };

  var App = {
    initTheme: function () {
      var saved = localStorage.getItem('esurat_theme') || 'dark';
      document.documentElement.classList.toggle('light', saved === 'light');
      document.documentElement.classList.toggle('dark', saved !== 'light');
    },
    toggleTheme: function () {
      var isLight = document.documentElement.classList.toggle('light');
      document.documentElement.classList.toggle('dark', !isLight);
      localStorage.setItem('esurat_theme', isLight ? 'light' : 'dark');
    },
    renderAdminShell: function () {
      var root = document.getElementById('app-root');
      var me = window.Sesi.me || { nama: 'User', role: 'Staf Administrasi', email: '' };
      var boot = window.Sesi.boot || { badge: {}, branding: { orgName: 'e-SURAT UMKM BNI' } };
      var badge = boot.badge || {};

      var navHtml = '';
      window.Router.MENU_DEF.forEach(function (m) {
        if (m.group) {
          navHtml += '<div class="sb-group">' + m.group + '</div>';
          return;
        }
        if (m.roles && m.roles.indexOf(me.role) === -1) return;
        var bVal = m.badgeKey && badge[m.badgeKey] ? '<span class="sb-badge">' + badge[m.badgeKey] + '</span>' : '';
        navHtml += '<a class="sb-link" href="#/' + m.id + '">' + window.svgIcon(m.icon) + '<span>' + m.label + '</span>' + bVal + '</a>';
      });

      root.innerHTML =
        '<div class="app-shell">' +
        '  <aside class="sidebar" id="sidebar">' +
        '    <div class="sb-head">' +
        '      <div style="display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px">' +
        '        <span class="lp-brand-bars"><span></span><span></span><span></span></span>' +
        '        <span>e-SURAT <span style="color:var(--accent)">BNI</span></span>' +
        '      </div>' +
        '      <button class="btn btn-ghost btn-sm menu-btn" id="sb-close">✕</button>' +
        '    </div>' +
        '    <nav class="sb-nav" aria-label="Menu Admin">' + navHtml + '</nav>' +
        '    <div class="sb-foot">' +
        '      <div style="flex:1;min-width:0">' +
        '        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + window.esc(me.nama) + '</div>' +
        '        <div style="font-size:11px;color:var(--accent)">' + window.esc(me.role) + '</div>' +
        '      </div>' +
        '      <button class="btn btn-ghost btn-sm" id="btn-logout" title="Keluar">' + window.svgIcon('logout') + '</button>' +
        '    </div>' +
        '  </aside>' +
        '  <div class="main-wrap">' +
        '    <header class="topbar">' +
        '      <div style="display:flex;align-items:center;gap:12px">' +
        '        <button class="btn btn-ghost btn-sm menu-btn" id="sb-open" aria-label="Buka Menu">' + window.svgIcon('menu') + '</button>' +
        '        <h1 id="page-title" style="margin:0;font-size:1.15rem;font-weight:700">Dashboard</h1>' +
        '      </div>' +
        '      <div style="display:flex;align-items:center;gap:8px">' +
        '        <button class="btn btn-ghost btn-sm" id="btn-refresh" title="Segarkan Data">' + window.svgIcon('refresh') + '<span class="hide-sm">Segarkan</span></button>' +
        '        <button class="btn btn-ghost btn-sm" id="btn-theme" title="Ubah Tema Gelap/Terang">' + window.svgIcon('sun') + '</button>' +
        '      </div>' +
        '    </header>' +
        '    <main class="isi-wrap" id="isi-utama"></main>' +
        '  </div>' +
        '</div>' +
        '<nav class="mobile-bnav" aria-label="Navigasi Mobile">' +
        '  <a href="#/dashboard">' + window.svgIcon('dashboard') + '<span>Home</span></a>' +
        '  <a href="#/surat-keluar">' + window.svgIcon('send') + '<span>Surat</span></a>' +
        '  <a href="#/surat-jalan">' + window.svgIcon('truck') + '<span>SJ Batch</span></a>' +
        '  <a href="#/archive-search">' + window.svgIcon('search') + '<span>Arsip</span></a>' +
        '</nav>';

      document.getElementById('btn-theme').onclick = App.toggleTheme;
      document.getElementById('btn-refresh').onclick = function () { window.Router.muatUlang(true); };
      document.getElementById('btn-logout').onclick = function () {
        window.Sesi.hapus();
        window.Router.hapusState();
        App.renderAuthOrPublic();
      };
      var sb = document.getElementById('sidebar');
      document.getElementById('sb-open').onclick = function () { sb.classList.add('open'); };
      document.getElementById('sb-close').onclick = function () { sb.classList.remove('open'); };
      sb.querySelectorAll('.sb-link').forEach(function (a) {
        a.addEventListener('click', function () { sb.classList.remove('open'); });
      });

      window.Router.pasangPrefetch();
      // Idle prefetch 4 menu teratas
      window.Data.prefetch([
        ['suratMasuk.list', {}],
        ['suratKeluar.list', {}],
        ['suratJalan.list', {}],
        ['radar.list', {}]
      ]);
    },
    renderAuthOrPublic: function () {
      if (window.Sesi.token && window.Sesi.me) {
        // F5 tanpa menunggu (Turbo2 §4.3)
        if (window.Sesi.boot) {
          this.renderAdminShell();
          window.Data.pulihkanSesi();
          window.Router.tampilkan();
          window.API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
            if (window.hashData(b) !== window.hashData(window.Sesi.boot)) {
              window.Sesi.simpanBoot(b);
            }
          }).catch(function () {});
        } else {
          this.renderAdminShell();
          window.Router.tampilkan();
        }
      } else {
        window.API.hangatkan('public');
        window.renderLandingPage();
      }
    }
  };

  window.App = App;
  document.addEventListener('DOMContentLoaded', function () {
    App.initTheme();
    App.renderAuthOrPublic();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
  });
})();
