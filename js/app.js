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

  // Chunked Upload 64 KB per chunk (aman di bawah batas 100 KB GAS CacheService)
  window.uploadFileChunked = function (file, folderKey, wantThumb) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve('');
      if (file.size > 15 * 1024 * 1024) return reject(new Error('Ukuran berkas maksimal 15 MB.'));
      if (window.API.isMock()) {
        if (wantThumb) {
          var rd = new FileReader();
          rd.onload = function () { resolve(rd.result); };
          rd.readAsDataURL(file);
          return;
        }
        return resolve('https://drive.google.com/file/d/DEMO_' + encodeURIComponent(file.name) + '/view');
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Gagal membaca berkas lokal.')); };
      reader.onload = async function () {
        try {
          var dataUrl = String(reader.result || '');
          var b64 = dataUrl.indexOf(',') > -1 ? dataUrl.split(',')[1] : dataUrl;
          var CHUNK_SZ = 64 * 1024; // 64 KB aman untuk CacheService (maks 100 KB)
          var total = Math.max(1, Math.ceil(b64.length / CHUNK_SZ));
          var uploadId = 'UP-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
          for (var c = 0; c < total; c++) {
            window.toast('Mengunggah berkas (' + (c + 1) + '/' + total + ')...', '');
            await window.T('uploadChunk', {
              uploadId: uploadId, chunkIndex: c, chunkData: b64.substr(c * CHUNK_SZ, CHUNK_SZ)
            }, { diam: true });
          }
          var fin = await window.T('finalizeMergeChunks', {
            uploadId: uploadId, totalChunks: total, fileName: file.name,
            mimeType: file.type || 'application/octet-stream', folderKey: folderKey || 'FOLDER_SURAT_KELUAR'
          });
          resolve(wantThumb ? (fin.thumbnail || fin.file_path || '') : (fin.file_path || ''));
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsDataURL(file);
    });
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
    bolehMenu: function (m) {
      if (!m || !m.id) return false;
      var me = window.Sesi && window.Sesi.me;
      if (!me) return false;
      if (me.role === 'Super Admin') return true;
      var bootMe = window.Sesi && window.Sesi.boot && window.Sesi.boot.me;
      var am = (me.aksesMenu) || (bootMe && bootMe.aksesMenu);
      if (am && am[m.id] !== undefined) return am[m.id] !== 'tidak';
      return !m.roles || m.roles.indexOf(me.role) > -1;
    },
    renderAdminShell: function () {
      var root = document.getElementById('app-root');
      var me = window.Sesi.me || { nama: 'User', role: 'Staf Administrasi', email: '' };
      var boot = window.Sesi.boot || { badge: {}, branding: { orgName: 'e-SURAT UMKM BNI' } };
      var badge = boot.badge || {};

      var navHtml = '';
      window.Router.MENU_DEF.forEach(function (m) {
        if (m.group) return;
        if (!App.bolehMenu(m)) return;
        var bCls = m.badgeKey === 'radarExpired' ? 'sb-badge warn' : 'sb-badge';
        var bVal = m.badgeKey && badge[m.badgeKey] ? '<span class="' + bCls + '">' + badge[m.badgeKey] + '</span>' : '';
        navHtml += '<a class="sb-link" href="#/' + m.id + '"><div class="sb-link-in">' + window.svgIcon(m.icon) + '<span>' + m.label + '</span></div>' + bVal + '</a>';
      });

      root.innerHTML =
        '<div class="ambient-glows" aria-hidden="true"><div class="glow-1"></div><div class="glow-2"></div></div>' +
        '<div class="app-shell">' +
        '  <aside class="sidebar" id="sidebar">' +
        '    <div class="sb-head">' +
        '      <div style="display:flex;align-items:center;gap:12px;min-width:0">' +
        '        <div class="sb-logo-box">' + window.svgIcon('contract') + '</div>' +
        '        <div style="min-width:0"><div style="font-weight:700;font-size:15px;color:var(--primary);line-height:1.2">e-Surat BNI</div><div style="font-size:10px;font-weight:600;color:var(--text-muted);letter-spacing:0.06em">Admin Panel</div></div>' +
        '      </div>' +
        '      <button class="btn btn-ghost btn-sm menu-btn" id="sb-close">✕</button>' +
        '    </div>' +
        '    <nav class="sb-nav" aria-label="Menu Admin">' + navHtml + '</nav>' +
        '    <div class="sb-foot">' +
        '      <div style="display:flex;align-items:center;gap:8px;min-width:0">' +
        '        <span class="pulse-dot"></span>' +
        '        <span style="font-size:11px;font-weight:600;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + window.esc(me.role) + '</span>' +
        '      </div>' +
        '      <button class="btn btn-ghost btn-sm" id="btn-logout" title="Keluar">' + window.svgIcon('logout') + '</button>' +
        '    </div>' +
        '  </aside>' +
        '  <div class="main-wrap">' +
        '    <header class="topbar">' +
        '      <div style="display:flex;align-items:center;gap:14px">' +
        '        <button class="btn btn-ghost btn-sm menu-btn" id="sb-open" aria-label="Buka Menu">' + window.svgIcon('menu') + '</button>' +
        '        <nav class="hide-sm" style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="color:var(--text-muted)">e-Surat BNI</span><span style="color:var(--outline)">&gt;</span><span id="page-title" style="color:var(--primary);font-weight:600">Dashboard</span></nav>' +
        '        <div class="hide-sm" style="position:relative;margin-left:10px">' +
        '          <span style="position:absolute;left:10px;top:9px;color:var(--text-muted);pointer-events:none">' + window.svgIcon('search') + '</span>' +
        '          <input id="tb-global-search" name="esurat_global_q_' + Date.now() + '" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="tb-search" placeholder="Search documents, QR, users..." type="search">' +
        '        </div>' +
        '      </div>' +
        '      <div style="display:flex;align-items:center;gap:10px">' +
        '        <button class="btn btn-ghost btn-sm" id="btn-refresh" title="Segarkan Data">' + window.svgIcon('refresh') + '<span class="hide-sm">Segarkan</span></button>' +
        '        <button class="btn btn-ghost btn-sm" id="btn-theme" title="Ubah Tema Gelap/Terang">' + window.svgIcon('moon') + '</button>' +
        '        <div style="width:1px;height:22px;background:var(--border)"></div>' +
        '        <div style="display:flex;align-items:center;gap:8px">' +
        '          <div style="width:32px;height:32px;border-radius:9999px;background:rgba(0,212,255,0.18);border:1px solid rgba(0,212,255,0.4);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px">' + window.esc((me.nama || 'A').slice(0, 2).toUpperCase()) + '</div>' +
        '          <div class="hide-sm" style="line-height:1.2"><div style="font-size:12.5px;font-weight:600">' + window.esc(me.nama) + '</div><div style="font-size:10.5px;color:var(--text-muted)">' + window.esc(me.email) + '</div></div>' +
        '        </div>' +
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
      var tbSearch = document.getElementById('tb-global-search');
      if (tbSearch) {
        tbSearch.value = '';
        tbSearch.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') window.Router.buka('archive-search');
        });
      }
      document.getElementById('btn-logout').onclick = function () {
        var meOut = window.Sesi.me || {};
        window.T('auth.logout', { nama: meOut.nama || meOut.username || meOut.email || 'User' }, { diam: true }).catch(function () {});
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

      window.API.hangatkan('admin');
      window.Router.pasangPrefetch();
      // Turbo2 §4.4: prefetch 4 menu utama paling ringan sesuai peran saat idle agar GAS tidak jenuh
      var roleMenus = window.Router.MENU_DEF.filter(function (m) {
        return m.id && m.id !== 'studio-dokumen' && (!m.roles || m.roles.indexOf(me.role) !== -1);
      }).slice(0, 4);
      var topCalls = [];
      roleMenus.forEach(function (m) {
        var h = window.Router.getHalaman(m.id);
        if (h && h.muat) topCalls = topCalls.concat(h.muat());
      });
      if (topCalls.length) window.Data.prefetch(topCalls);
    },
    renderAuthOrPublic: function () {
      var vParam = new URLSearchParams(window.location.search || '').get('verify');
      if (vParam) {
        if (typeof window.renderPublicVerifyPage === 'function') {
          window.renderPublicVerifyPage(vParam, '');
        } else {
          window.API.hangatkan('public');
          window.renderLandingPage();
        }
        return;
      }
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

  // Auto-logout otomatis setelah 15 menit tidak ada pemakaian (idle)
  var IDLE_MS = 15 * 60 * 1000;
  function catatAktif() {
    try { sessionStorage.setItem('esurat_last_act', String(Date.now())); } catch (e) {}
  }
  ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'].forEach(function (ev) {
    document.addEventListener(ev, catatAktif, { passive: true });
  });
  setInterval(function () {
    if (!window.Sesi || !window.Sesi.token) return;
    var last = Number(sessionStorage.getItem('esurat_last_act') || 0);
    if (last && (Date.now() - last) >= IDLE_MS) {
      var meIdle = window.Sesi.me || {};
      window.T('auth.logout', { nama: (meIdle.nama || meIdle.username || 'User') + ' (Idle)' }, { diam: true }).catch(function () {});
      window.Sesi.hapus();
      window.Router.hapusState();
      try { sessionStorage.removeItem('esurat_last_act'); } catch (e) {}
      window.toast('Logout otomatis: tidak ada aktivitas selama 15 menit.', 'err');
      App.renderAuthOrPublic();
    }
  }, 30000);

  window.App = App;
  document.addEventListener('DOMContentLoaded', function () {
    var last = Number(sessionStorage.getItem('esurat_last_act') || 0);
    if (last && (Date.now() - last) >= IDLE_MS && window.Sesi) {
      window.Sesi.hapus();
    }
    catatAktif();
    App.initTheme();
    App.renderAuthOrPublic();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
  });
})();
