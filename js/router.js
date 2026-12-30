/**
 * router.js — Router SPA Instan (0ms navigasi, skeleton tertunda 90ms, penjaga seq, prefetch niat)
 */
(function () {
  var Halaman = {};
  var HST = {}; // State filter/tab per halaman
  var seq = 0;
  var aktifId = 'dashboard';
  var niatTerakhir = {};

  var MENU_DEF = [
    { group: 'Utama' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', roles: ['Super Admin', 'Admin', 'Staf Administrasi', 'Staf Gudang'] },
    { id: 'radar-tenggat', label: 'Radar Tenggat', icon: 'radar', roles: ['Super Admin', 'Admin'], badgeKey: 'radarExpired' },
    { group: 'Persuratan & Dokumen' },
    { id: 'surat-masuk', label: 'Surat Masuk', icon: 'inbox', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'surat-keluar', label: 'Surat Keluar & Template', icon: 'send', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'surat-jalan', label: 'Surat Jalan Batch', icon: 'truck', roles: ['Super Admin', 'Admin', 'Staf Administrasi', 'Staf Gudang'] },
    { id: 'studio-dokumen', label: 'Studio Dokumen', icon: 'contract', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { group: 'Kontrak, Pajak & Arsip' },
    { id: 'kontrak-keluar', label: 'Kontrak Keluar', icon: 'contract', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'kontrak-masuk', label: 'Kontrak Masuk', icon: 'contract', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'e-faktur', label: 'E-Faktur (Coretax)', icon: 'receipt', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'arsip-penting', label: 'Arsip Penting', icon: 'star', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { id: 'archive-search', label: 'Archive Search', icon: 'search', roles: ['Super Admin', 'Admin', 'Staf Administrasi', 'Staf Gudang'] },
    { id: 'verifikasi-qr', label: 'Verifikasi QR', icon: 'qr', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { group: 'Keuangan & CRM' },
    { id: 'tagihan', label: 'Tagihan & Pembayaran', icon: 'wallet', roles: ['Super Admin', 'Admin', 'Staf Administrasi'], badgeKey: 'pendingPayment' },
    { id: 'crm-notif', label: 'CRM & Notifikasi WA', icon: 'chat', roles: ['Super Admin', 'Admin', 'Staf Administrasi'] },
    { group: 'Laporan & Sistem' },
    { id: 'laporan-bulanan', label: 'Laporan & Ekspor', icon: 'chart', roles: ['Super Admin', 'Admin'] },
    { id: 'history-log', label: 'History Log', icon: 'history', roles: ['Super Admin', 'Admin'] },
    { id: 'user-management', label: 'User Management', icon: 'users', roles: ['Super Admin'] },
    { id: 'hak-akses', label: 'Hak Akses Role', icon: 'shield', roles: ['Super Admin'] },
    { id: 'settings', label: 'Settings & Migrasi', icon: 'settings', roles: ['Super Admin'] }
  ];

  var Router = {
    MENU_DEF: MENU_DEF,
    daftar: function (id, spec) {
      Halaman[id] = spec;
    },
    getHalaman: function (id) {
      return Halaman[id];
    },
    state: function (id) {
      if (!HST[id]) HST[id] = {};
      return HST[id];
    },
    hapusState: function () { HST = {}; },
    buka: function (id) {
      if (!id) id = 'dashboard';
      if (window.location.hash !== '#/' + id) {
        window.location.hash = '#/' + id;
        return;
      }
      this.tampilkan();
    },
    tampilkan: function (isSilent) {
      var hash = window.location.hash.replace(/^#\/?/, '');
      var id = (hash.split(/[?\/]/)[0]) || 'dashboard';
      if (!Halaman[id]) id = 'dashboard';
      aktifId = id;

      var role = (window.Sesi.me && window.Sesi.me.role) || 'Staf Administrasi';
      var menuItem = MENU_DEF.filter(function (m) { return m.id === id; })[0];
      var allowed = window.App && typeof window.App.bolehMenu === 'function'
        ? window.App.bolehMenu(menuItem)
        : (!menuItem || !menuItem.roles || menuItem.roles.indexOf(role) > -1);
      if (menuItem && !allowed) {
        window.toast && window.toast('Peran Anda tidak memiliki akses ke menu ini.', 'err');
        id = 'dashboard';
        aktifId = 'dashboard';
        window.location.hash = '#/dashboard';
      }

      // Highlight menu aktif seketika (0ms)
      document.querySelectorAll('.sb-link, .mobile-bnav a').forEach(function (a) {
        var target = (a.getAttribute('href') || '').replace('#/', '');
        a.classList.toggle('active', target === id);
      });
      var titleEl = document.getElementById('page-title');
      if (titleEl && Halaman[id]) titleEl.textContent = Halaman[id].judul;

      var wrap = document.getElementById('isi-utama');
      if (!wrap) return;

      var mySeq = ++seq;
      var skelTimer = null;
      if (!isSilent) {
        skelTimer = setTimeout(function () {
          if (mySeq !== seq) return;
          wrap.innerHTML =
            '<div class="isi-hal">' +
            '<div class="kpi-grid"><div class="skel" style="height:96px"></div><div class="skel" style="height:96px"></div><div class="skel" style="height:96px"></div><div class="skel" style="height:96px"></div></div>' +
            '<div class="skel" style="height:320px"></div></div>';
        }, 90);
      }

      var container = document.createElement('div');
      container.className = 'isi-hal';
      var ctx = {
        id: id,
        el: container,
        state: this.state(id),
        basi: function () { return mySeq !== seq; },
        on: function (ev, sel, fn) {
          container.addEventListener(ev, function (e) {
            var tgt = e.target.closest ? e.target.closest(sel) : null;
            if (tgt && container.contains(tgt)) fn(e, tgt);
          });
        }
      };

      var hal = Halaman[id];
      Promise.resolve(hal.render(ctx)).then(function () {
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        var scrollY = isSilent ? window.scrollY : 0;
        wrap.innerHTML = '';
        wrap.appendChild(container);
        if (isSilent) window.scrollTo(0, scrollY);
        else window.scrollTo(0, 0);
      }).catch(function (err) {
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        wrap.innerHTML = '<div class="glass-card"><p style="color:var(--error);font-weight:600">Gagal memuat halaman: ' + (err.message || err) + '</p><button class="btn btn-primary" onclick="Router.muatUlang(true)">Coba Lagi</button></div>';
      });
    },
    muatUlang: function (paksa) {
      var cur = document.querySelector('#isi-utama > .isi-hal');
      if (cur) cur.classList.add('memuat-ulang');
      if (paksa && Halaman[aktifId] && Halaman[aktifId].muat) {
        var nowMs = Date.now();
        Halaman[aktifId].muat().forEach(function (x) {
          var k = window.Data.kunci(x[0], x[1]);
          var ent = window.Data.c[k];
          if (ent && (ent.basi || (nowMs - ent.t > 2000))) { ent.basi = true; ent.tulis = true; }
        });
      }
      this.tampilkan(true);
    },
    segarkanDiam: window.debounce(function () {
      Router.tampilkan(true);
    }, 120),
    pasangPrefetch: function () {
      ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
        document.addEventListener(ev, function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#/"]');
          if (!a) return;
          var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0];
          var d = Halaman[id];
          if (!d || !d.muat || Date.now() - (niatTerakhir[id] || 0) < 30000) return;
          niatTerakhir[id] = Date.now();
          window.Data.prefetch(d.muat(), true);
        }, { passive: true });
      });
    }
  };

  window.addEventListener('hashchange', function () {
    if (window.Sesi && window.Sesi.token) Router.tampilkan();
  });

  window.Router = Router;
})();
