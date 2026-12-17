/**
 * pages-public.js — Landing Page Enterprise (GridOptima) + Verifikasi QR Publik + Login Modal
 * Sesuai Stitch: landing_page_verifikasi_qr_publik & landing_page_verifikasi_qr_publik_mobile
 */
(function () {
  window.renderLandingPage = function () {
    var root = document.getElementById('app-root');
    if (!root) return;

    root.innerHTML =
      '<header class="lp-header">' +
      '  <div class="lp-container lp-nav">' +
      '    <a href="#" class="lp-brand">' +
      '      <span class="lp-brand-bars"><span></span><span></span><span></span></span>' +
      '      <span>e-SURAT <span style="color:var(--gold)">UMKM</span></span>' +
      '    </a>' +
      '    <nav class="lp-links" aria-label="Navigasi Utama">' +
      '      <a href="#fitur">Fitur</a>' +
      '      <a href="#verifikasi-qr">Verifikasi QR</a>' +
      '      <a href="#tentang">Tentang</a>' +
      '    </nav>' +
      '    <div style="display:flex;align-items:center;gap:10px">' +
      '      <button class="btn btn-ghost btn-sm" id="lp-theme-btn" aria-label="Toggle Tema" style="color:#E8EBF0;border-color:rgba(255,255,255,0.2)">' + window.svgIcon('moon') + '</button>' +
      '      <button class="btn btn-gold" id="lp-login-btn">Login Admin</button>' +
      '    </div>' +
      '  </div>' +
      '</header>' +
      '<main>' +
      '  <section class="lp-hero">' +
      '    <div class="lp-container lp-hero-grid">' +
      '      <div>' +
      '        <p class="lp-kicker">SISTEM PERSURATAN & ARSIP DIGITAL UMKM BNI</p>' +
      '        <h1 class="lp-h1">Kelola Persuratan & Verifikasi Dokumen <span style="color:var(--gold)">Lebih Cepat dan Aman</span></h1>' +
      '        <p class="lp-sub">Platform terpadu untuk manajemen persuratan pengadaan dengan penomoran atomik bebas duplikasi, penerbitan Surat Jalan batch dalam satu klik, serta validasi keaslian dokumen berbasis QR Code HMAC-SHA256.</p>' +
      '        <div class="lp-actions">' +
      '          <a href="#verifikasi-qr" class="btn btn-gold">Verifikasi Dokumen</a>' +
      '          <button class="btn btn-ghost" id="lp-hero-login" style="color:#fff;border-color:rgba(255,255,255,0.3)">Masuk Panel Admin</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="lp-card-preview">' +
      '        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px;margin-bottom:16px">' +
      '          <span style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:#E8EBF0">ARSIP DIGITAL TERENKRIPSI</span>' +
      '          <span class="badge badge-warn">HMAC-SHA256</span>' +
      '        </div>' +
      '        <div style="display:flex;flex-direction:column;gap:10px">' +
      '          <div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:#9CA3AF">Nomor Surat Atomik</div><div style="font-family:monospace;font-weight:700">SK-001/UMKM-BNI/XII/2026</div></div>' +
      '            <span class="badge badge-ok">Terverifikasi</span>' +
      '          </div>' +
      '          <div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:#9CA3AF">Surat Jalan Batch</div><div style="font-family:monospace;font-weight:700">SJ-20261214-001</div></div>' +
      '            <span class="badge badge-info">Multi-Item</span>' +
      '          </div>' +
      '          <div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:#9CA3AF">E-Faktur Coretax DJP</div><div style="font-family:monospace;font-weight:700">010.004-26.88912345</div></div>' +
      '            <span class="badge badge-ok">Normal</span>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="fitur" class="lp-features">' +
      '    <div class="lp-container">' +
      '      <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 8px">Arsitektur Enterprise untuk UMKM Pengadaan</h2>' +
      '      <p style="color:var(--text-muted);margin:0">Dirancang dengan standar kecepatan instan, keamanan berlapis, dan integrasi penuh Google Workspace.</p>' +
      '      <div class="lp-feat-grid">' +
      '        <div class="lp-feat-card"><h3 style="margin:0 0 8px;font-size:1.05rem">Penomoran Atomik</h3><p style="margin:0;font-size:13.5px;color:var(--text-muted)">17 jenis surat counter global tahunan & 2 jenis Berita Acara retroaktif bebas duplikasi.</p></div>' +
      '        <div class="lp-feat-card"><h3 style="margin:0 0 8px;font-size:1.05rem">Verifikasi QR HMAC</h3><p style="margin:0;font-size:13.5px;color:var(--text-muted)">Setiap dokumen & kwitansi dilindungi tanda tangan kriptografi HMAC-SHA256.</p></div>' +
      '        <div class="lp-feat-card"><h3 style="margin:0 0 8px;font-size:1.05rem">Surat Jalan Batch</h3><p style="margin:0;font-size:13.5px;color:var(--text-muted)">Pilih banyak barang sekaligus, potong stok otomatis, dan cetak resi thermal 58/80mm.</p></div>' +
      '        <div class="lp-feat-card"><h3 style="margin:0 0 8px;font-size:1.05rem">Radar Tenggat & CRM</h3><p style="margin:0;font-size:13.5px;color:var(--text-muted)">Pantau kontrak kedaluwarsa secara proaktif & kirim notifikasi WA/Email otomatis.</p></div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="verifikasi-qr" class="lp-verify-sec">' +
      '    <div class="lp-container">' +
      '      <div style="text-align:center;max-width:640px;margin:0 auto">' +
      '        <p class="lp-kicker">LAYANAN VERIFIKASI PUBLIK</p>' +
      '        <h2 style="font-size:1.85rem;font-weight:700;margin:0 0 10px">Cek Keaslian Dokumen & Kwitansi</h2>' +
      '        <p style="color:#CBD5E1;margin:0;font-size:14px">Masukkan Nomor Surat atau string QR Code (contoh: <code style="color:var(--gold)">SK-001/UMKM-BNI/XII/2026</code>) untuk memvalidasi keaslian.</p>' +
      '      </div>' +
      '      <div class="lp-verify-box">' +
      '        <div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '          <input type="text" id="pub-qr-input" class="input" placeholder="Tempel string QR atau ketik nomor surat..." style="flex:1;min-width:220px;background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(255,255,255,0.2)">' +
      '          <button class="btn btn-gold" id="pub-qr-btn">Verifikasi Sekarang</button>' +
      '        </div>' +
      '        <div id="pub-qr-result" style="margin-top:18px"></div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <footer id="tentang" style="background:#091722;color:#9CA3AF;padding:28px 0;text-align:center;font-size:13px;border-top:1px solid rgba(255,255,255,0.08)">' +
      '    <div class="lp-container">&copy; 2026 e-SURAT UMKM / e-Arsip BNI v3.5.1 — Static SPA + Google Apps Script REST API.</div>' +
      '  </footer>' +
      '</main>';

    document.getElementById('lp-theme-btn').onclick = window.App.toggleTheme;
    document.getElementById('lp-login-btn').onclick = openLoginModal;
    document.getElementById('lp-hero-login').onclick = openLoginModal;
    document.getElementById('pub-qr-btn').onclick = runPublicVerify;
    document.getElementById('pub-qr-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runPublicVerify();
    });
  };

  function runPublicVerify() {
    var val = (document.getElementById('pub-qr-input').value || '').trim();
    var box = document.getElementById('pub-qr-result');
    if (!val) {
      box.innerHTML = '<div style="color:#fbbf24;font-size:13px">Masukkan nomor surat atau data QR terlebih dahulu.</div>';
      return;
    }
    box.innerHTML = '<div style="color:#CBD5E1;font-size:13px">Memverifikasi tanda tangan kriptografi...</div>';
    window.API.panggil('verifyQR', { qr_data: val }, { diam: true }).then(function (r) {
      if (!r.valid) {
        box.innerHTML = '<div style="padding:14px;border-radius:10px;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.4);color:#fecaca"><strong>TIDAK VALID:</strong> ' + window.esc(r.message || 'Dokumen tidak ditemukan.') + '</div>';
        return;
      }
      box.innerHTML =
        '<div style="padding:16px;border-radius:10px;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.4);color:#d1fae5">' +
        '  <div style="font-weight:700;margin-bottom:8px;color:#34d399">DOKUMEN ASLI & TERVERIFIKASI</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;font-size:13px">' +
        '    <div><span style="color:#9CA3AF">Nomor:</span><br><strong>' + window.esc(r.nomor) + '</strong></div>' +
        '    <div><span style="color:#9CA3AF">Perihal:</span><br><strong>' + window.esc(r.perihal) + '</strong></div>' +
        '    <div><span style="color:#9CA3AF">Tanggal Terbit:</span><br><strong>' + window.esc(r.tanggal_terbit) + '</strong></div>' +
        '    <div><span style="color:#9CA3AF">Status:</span><br><strong>' + window.esc(r.status) + '</strong></div>' +
        '  </div>' +
        '</div>';
    }).catch(function (err) {
      box.innerHTML = '<div style="color:#f87171">' + window.esc(err.message) + '</div>';
    });
  }

  function openLoginModal() {
    var isDemo = window.API.isMock();
    window.showModal('Masuk ke Panel Admin e-SURAT BNI',
      '<div style="display:flex;flex-direction:column;gap:14px">' +
      (isDemo
        ? '<div class="badge badge-info" style="padding:10px 12px;border-radius:10px;white-space:normal">Mode Demo Lokal Aktif (GAS_API_URL belum diisi). Anda dapat mencoba semua 32 modul & 4 peran RBAC langsung.</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '  <button class="btn btn-primary" data-demo-role="darurat">Demo Super Admin</button>' +
          '  <button class="btn btn-secondary" data-demo-role="admin">Demo Admin</button>' +
          '  <button class="btn btn-ghost" data-demo-role="staf">Demo Staf Admin</button>' +
          '  <button class="btn btn-ghost" data-demo-role="gudang">Demo Staf Gudang</button>' +
          '</div><hr style="border:0;border-top:1px solid var(--border);margin:4px 0">'
        : '') +
      '<div class="field"><label>Username Akses Darurat / Admin</label><input id="log-user" class="input" placeholder="darurat" value="darurat"></div>' +
      '<div class="field"><label>Kata Sandi</label><input id="log-pass" type="password" class="input" placeholder="••••••••"></div>' +
      '<button class="btn btn-gold" id="btn-login-submit" style="width:100%">Masuk Sekarang</button>' +
      '</div>'
    );

    setTimeout(function () {
      document.querySelectorAll('[data-demo-role]').forEach(function (btn) {
        btn.onclick = function () { doLogin(btn.getAttribute('data-demo-role'), 'demo123'); };
      });
      var sub = document.getElementById('btn-login-submit');
      if (sub) sub.onclick = function () {
        doLogin(document.getElementById('log-user').value, document.getElementById('log-pass').value);
      };
    }, 30);
  }

  function doLogin(u, p) {
    // Turbo2 §4.3: Login + auth.boot + dash.summary dalam 1 panggilan (_sesudah)
    window.T('auth.loginDarurat', { username: u, password: p }, {
      lengkap: true,
      sesudah: [['auth.boot', {}], ['dash.summary', {}]]
    }).then(function (res) {
      window.closeModal();
      window.Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      if (boot && boot.ok) window.Sesi.simpanBoot(boot.data);
      window.App.renderAdminShell();
      window.Router.buka('dashboard');
      window.toast('Selamat datang, ' + res.data.me.nama, 'ok');
    }).catch(function (err) {
      window.toast(err.message || 'Login gagal', 'err');
    });
  }
})();
