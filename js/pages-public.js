/**
 * pages-public.js — 1:1 Stitch Landing Page (GridOptima) + Two-Column QR Verification + Login Modal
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
      '      <a href="#kontak">Kontak</a>' +
      '    </nav>' +
      '    <div style="display:flex;align-items:center;gap:12px">' +
      '      <button class="btn btn-ghost btn-sm" id="lp-theme-btn" aria-label="Toggle Dark/Light Mode" style="color:var(--cool-gray);border-color:rgba(255,255,255,0.2)">' + window.svgIcon('moon') + '</button>' +
      '      <button class="btn btn-gold" id="lp-login-btn">Login Admin</button>' +
      '    </div>' +
      '  </div>' +
      '</header>' +
      '<main>' +
      '  <section class="lp-hero">' +
      '    <div class="lp-grid-pattern"></div>' +
      '    <div class="lp-container lp-hero-grid">' +
      '      <div>' +
      '        <p class="lp-kicker">SISTEM PERSURATAN & ARSIP DIGITAL UMKM</p>' +
      '        <h1 class="lp-h1">Kelola Persuratan & Verifikasi Dokumen <span style="color:var(--gold)">Lebih Cepat dan Aman</span></h1>' +
      '        <p class="lp-sub">Platform terpadu untuk manajemen persuratan pengadaan dengan penomoran atomik bebas duplikasi, penerbitan Surat Jalan batch dalam satu klik, serta validasi keaslian dokumen berbasis QR Code HMAC-SHA256.</p>' +
      '        <div class="lp-actions">' +
      '          <a href="#verifikasi-qr" class="btn btn-gold">Verifikasi Dokumen &rarr;</a>' +
      '          <button class="btn btn-ghost" id="lp-hero-login" style="color:#fff;border-color:rgba(255,255,255,0.3)">Login Admin</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="lp-card-preview">' +
      '        <div style="font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:rgba(232,235,240,0.65);margin-bottom:8px">NOMOR SURAT TERAKHIR TERBIT (LIVE)</div>' +
      '        <div id="lp-live-nomor" style="font-family:monospace;font-size:1.35rem;font-weight:700;color:#67e8f9;line-height:1.25">Belum ada surat terbit</div>' +
      '        <div id="lp-live-perihal" style="font-size:13px;color:rgba(232,235,240,0.85);margin:6px 0 20px">Siap menerbitkan nomor global pertama</div>' +
      '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '          <div style="padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12)"><div style="font-size:11.5px;color:rgba(232,235,240,0.75)">Surat Masuk</div><div id="lp-st-sm" style="font-size:1.4rem;font-weight:700;color:#fff;margin-top:4px">0</div></div>' +
      '          <div style="padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12)"><div style="font-size:11.5px;color:rgba(232,235,240,0.75)">Surat Keluar Terbit</div><div id="lp-st-sk" style="font-size:1.4rem;font-weight:700;color:#38bdf8;margin-top:4px">0</div></div>' +
      '          <div style="padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12)"><div style="font-size:11.5px;color:rgba(232,235,240,0.75)">Kontrak Aktif</div><div id="lp-st-kk" style="font-size:1.4rem;font-weight:700;color:#34d399;margin-top:4px">0</div></div>' +
      '          <div style="padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12)"><div style="font-size:11.5px;color:rgba(232,235,240,0.75)">Radar Tenggat</div><div id="lp-st-rad" style="font-size:1.4rem;font-weight:700;color:#f59e0b;margin-top:4px">0</div></div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="fitur" class="lp-features">' +
      '    <div class="lp-container">' +
      '      <div style="max-width:680px">' +
      '        <p style="font-size:12px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;opacity:0.7;margin:0 0 8px">KEUNGGULAN PLATFORM</p>' +
      '        <h2 style="font-size:clamp(1.75rem,3vw,2.25rem);font-weight:800;margin:0;letter-spacing:-0.02em">Fitur Unggulan e-SURAT UMKM</h2>' +
      '        <p style="margin:12px 0 0;opacity:0.8;font-size:15px">Dirancang khusus untuk mempercepat alur administrasi pengadaan, menjaga integritas nomor surat, dan mempermudah validasi publik.</p>' +
      '      </div>' +
      '      <div class="lp-feat-grid">' +
      '        <article class="lp-feat-card"><div class="lp-feat-ico">' + window.svgIcon('send') + '</div><h3 style="margin:0 0 8px;font-size:1.1rem;font-weight:700">Penomoran Atomik</h3><p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.6">Counter global & retroaktif bebas duplikasi untuk memastikan setiap surat memiliki identitas unik.</p></article>' +
      '        <article class="lp-feat-card"><div class="lp-feat-ico">' + window.svgIcon('qr') + '</div><h3 style="margin:0 0 8px;font-size:1.1rem;font-weight:700">Verifikasi QR</h3><p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.6">Keaslian dokumen terjamin dengan tanda tangan kriptografi HMAC-SHA256 yang tahan pemalsuan.</p></article>' +
      '        <article class="lp-feat-card"><div class="lp-feat-ico">' + window.svgIcon('truck') + '</div><h3 style="margin:0 0 8px;font-size:1.1rem;font-weight:700">Surat Jalan Batch</h3><p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.6">Terbitkan & cetak ratusan Surat Jalan pengadaan secara massal hanya dalam 1 klik.</p></article>' +
      '        <article class="lp-feat-card"><div class="lp-feat-ico">' + window.svgIcon('history') + '</div><h3 style="margin:0 0 8px;font-size:1.1rem;font-weight:700">Audit Trail</h3><p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.6">Riwayat aktivitas lengkap, akurat, dan transparan yang tercatat otomatis di Google Sheets.</p></article>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="verifikasi-qr" class="lp-verify-sec">' +
      '    <div class="lp-container">' +
      '      <div style="max-width:700px">' +
      '        <p class="lp-kicker" style="margin-bottom:8px">VALIDASI PUBLIK REAL-TIME</p>' +
      '        <h2 style="font-size:clamp(1.75rem,3vw,2.25rem);font-weight:800;margin:0;letter-spacing:-0.02em">Verifikasi Keaslian Dokumen Publik</h2>' +
      '        <p style="color:rgba(232,235,240,0.85);margin:10px 0 0;font-size:15px">Pindai atau masukkan kode QR untuk memvalidasi keaslian dokumen e-SURAT UMKM secara real-time.</p>' +
      '      </div>' +
      '      <div class="lp-verify-grid">' +
      '        <div class="lp-verify-input-card">' +
      '          <div style="display:flex;flex-direction:column;gap:18px">' +
      '            <div>' +
      '              <label for="pub-qr-input" style="display:block;font-size:13.5px;font-weight:600;color:var(--cool-gray);margin-bottom:8px">Kode QR atau Nomor Dokumen</label>' +
      '              <input type="text" id="pub-qr-input" class="input" placeholder="Contoh: SK-001/UMKM-BNI/XII/2026" style="background:var(--navy-dark);border-color:rgba(255,255,255,0.2);color:#fff">' +
      '            </div>' +
      '            <div>' +
      '              <span style="display:block;font-size:13.5px;font-weight:600;color:var(--cool-gray);margin-bottom:8px">Atau Unggah Gambar QR</span>' +
      '              <label class="lp-dropzone" for="qr-file-upload">' +
      '                <div style="color:var(--gold);margin-bottom:6px">' + window.svgIcon('qr') + '</div>' +
      '                <span style="font-size:13.5px;font-weight:600;color:#fff">Upload Gambar QR</span>' +
      '                <span style="font-size:11.5px;color:rgba(232,235,240,0.6);margin-top:2px">PNG, JPG, atau WEBP (Maks. 2MB)</span>' +
      '                <input accept="image/*" id="qr-file-upload" type="file" style="display:none">' +
      '              </label>' +
      '            </div>' +
      '            <button class="btn btn-gold" id="pub-qr-btn" style="width:100%;min-height:46px">Verifikasi Sekarang</button>' +
      '          </div>' +
      '        </div>' +
      '        <div class="lp-verify-result-card" id="pub-qr-result">' +
      '          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--cool-gray);padding-bottom:16px;margin-bottom:18px">' +
      '            <div><p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;opacity:0.6">Hasil Validasi Dokumen</p><h3 style="margin:2px 0 0;font-size:1.15rem;font-weight:700">Detail Sertifikat Elektronik</h3></div>' +
      '            <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9999px;background:#d1fae5;color:#065f46;border:1px solid #6ee7b7;font-size:11.5px;font-weight:700">SIAP VERIFIKASI REAL-TIME</span>' +
      '          </div>' +
      '          <dl class="lp-dl">' +
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Nomor</dt><dd style="margin:0;font-family:monospace;font-weight:700">SK-001/UMKM-BNI/XII/2026</dd></div>' +
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Tanggal Terbit</dt><dd style="margin:0;font-weight:600">01-12-2026</dd></div>' +
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Perihal</dt><dd style="margin:0;font-weight:600">Penetapan Tim Pengadaan Barang Jasa 2026</dd></div>' +
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Penerbit</dt><dd style="margin:0;font-weight:600">Super Admin</dd></div>' +
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Status</dt><dd style="margin:0"><span style="padding:2px 10px;border-radius:4px;font-size:12px;font-weight:700;background:#d1fae5;color:#065f46">Aktif</span></dd></div>' +
      '          </dl>' +
      '          <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--cool-gray);display:flex;justify-content:space-between;font-size:12px;opacity:0.65">' +
      '            <span>Tanda Tangan Digital: HMAC-SHA256</span><span>Terverifikasi secara real-time</span>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <footer class="lp-footer" id="kontak">' +
      '    <div class="lp-container">' +
      '      <div class="lp-footer-grid">' +
      '        <div>' +
      '          <div class="lp-brand" style="margin-bottom:12px"><span class="lp-brand-bars"><span></span><span></span><span></span></span><span>e-SURAT <span style="color:var(--gold)">UMKM</span></span></div>' +
      '          <p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.6;max-width:340px">Sistem Manajemen Persuratan, Surat Jalan Batch & Arsip Digital Pengadaan untuk tata kelola administrasi UMKM yang cepat, aman, dan terverifikasi.</p>' +
      '        </div>' +
      '        <div>' +
      '          <h4 style="margin:0 0 12px;font-size:13px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.06em">Tautan Cepat</h4>' +
      '          <div style="display:grid;gap:8px;font-size:13.5px;opacity:0.8"><a href="#fitur">Fitur Unggulan</a><a href="#verifikasi-qr">Verifikasi QR Publik</a><a href="#" id="ft-login-link">Login Admin</a></div>' +
      '        </div>' +
      '        <div>' +
      '          <h4 style="margin:0 0 12px;font-size:13px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:0.06em">Kontak</h4>' +
      '          <div style="display:grid;gap:8px;font-size:13.5px;opacity:0.8"><span>Email: admin@umkm-bni.id</span><span>Layanan Bantuan: Senin – Jumat, 08:00 – 17:00 WIB</span><span>Jakarta, Indonesia</span></div>' +
      '        </div>' +
      '      </div>' +
      '      <div style="padding-top:24px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:12px;opacity:0.65">' +
      '        <span>&copy; 2026 e-SURAT UMKM / e-Arsip BNI v3.5.1. All rights reserved.</span>' +
      '        <span>Static SPA + Google Apps Script REST API</span>' +
      '      </div>' +
      '    </div>' +
      '  </footer>' +
      '</main>';

    document.getElementById('lp-theme-btn').onclick = window.App.toggleTheme;
    document.getElementById('lp-login-btn').onclick = openLoginModal;
    document.getElementById('lp-hero-login').onclick = openLoginModal;
    document.getElementById('ft-login-link').onclick = function (e) { e.preventDefault(); openLoginModal(); };
    document.getElementById('pub-qr-btn').onclick = runPublicVerify;
    document.getElementById('pub-qr-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runPublicVerify();
    });

    var params = new URLSearchParams(window.location.search || '');
    var qVerify = params.get('verify');
    if (qVerify) {
      var pubIn = document.getElementById('pub-qr-input');
      if (pubIn) pubIn.value = qVerify;
      runPublicVerify();
      var secVer = document.getElementById('verifikasi-qr');
      if (secVer) setTimeout(function () { secVer.scrollIntoView({ behavior: 'smooth' }); }, 120);
    }

    window.API.panggil('public.stats', {}, { diam: true }).then(function (st) {
      if (!st) return;
      var elNo = document.getElementById('lp-live-nomor');
      var elPer = document.getElementById('lp-live-perihal');
      if (elNo && st.lastNomor) elNo.textContent = st.lastNomor;
      if (elPer && st.lastPerihal) elPer.textContent = st.lastPerihal;
      var s1 = document.getElementById('lp-st-sm'); if (s1) s1.textContent = st.suratMasuk || 0;
      var s2 = document.getElementById('lp-st-sk'); if (s2) s2.textContent = st.suratKeluar || 0;
      var s3 = document.getElementById('lp-st-kk'); if (s3) s3.textContent = st.kontrakAktif || 0;
      var s4 = document.getElementById('lp-st-rad'); if (s4) s4.textContent = st.radarTenggat || 0;
    }).catch(function () {});
  };

  function runPublicVerify() {
    var val = (document.getElementById('pub-qr-input').value || '').trim();
    if (val.indexOf('verify=') > -1) {
      try { val = new URL(val, window.location.origin).searchParams.get('verify') || val; } catch (e) {}
    }
    var box = document.getElementById('pub-qr-result');
    if (!val) {
      window.toast('Masukkan nomor surat atau data QR terlebih dahulu.', 'err');
      return;
    }
    window.API.panggil('verifyQR', { qr_data: val }, { diam: true }).then(function (r) {
      if (!r.valid) {
        box.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--cool-gray);padding-bottom:16px;margin-bottom:16px">' +
          '  <div><p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.6">Hasil Validasi Dokumen</p><h3 style="margin:2px 0 0;font-size:1.15rem">Verifikasi Gagal</h3></div>' +
          '  <span style="padding:6px 12px;border-radius:9999px;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;font-size:11.5px;font-weight:700">TIDAK VALID</span>' +
          '</div>' +
          '<p style="margin:0;color:#991b1b;font-weight:500">' + window.esc(r.message || 'Dokumen tidak ditemukan atau tanda tangan HMAC tidak cocok.') + '</p>';
        return;
      }
      box.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid var(--cool-gray);padding-bottom:16px;margin-bottom:18px">' +
        '  <div><p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.6">Hasil Validasi Dokumen</p><h3 style="margin:2px 0 0;font-size:1.15rem">Detail Sertifikat Elektronik</h3></div>' +
        '  <span style="padding:6px 12px;border-radius:9999px;background:#d1fae5;color:#065f46;border:1px solid #6ee7b7;font-size:11.5px;font-weight:700">DOKUMEN VALID & TERVERIFIKASI</span>' +
        '</div>' +
        '<dl class="lp-dl">' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Nomor</dt><dd style="margin:0;font-family:monospace;font-weight:700">' + window.esc(r.nomor) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Tanggal Terbit</dt><dd style="margin:0;font-weight:600">' + window.esc(window.fmtTgl(r.tanggal_terbit)) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Perihal</dt><dd style="margin:0;font-weight:600">' + window.esc(r.perihal) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Penerbit</dt><dd style="margin:0;font-weight:600">' + window.esc(r.penerbit) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Status</dt><dd style="margin:0"><span style="padding:2px 10px;border-radius:4px;font-size:12px;font-weight:700;background:#d1fae5;color:#065f46">' + window.esc(r.status) + '</span></dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Masa Berlaku</dt><dd style="margin:0;font-weight:600">' + window.esc(window.fmtTgl(r.expired_date)) + '</dd></div>' +
        '</dl>';
    }).catch(function (err) {
      window.toast(err.message, 'err');
    });
  }

  function openLoginModal() {
    var isDemo = window.API.isMock();
    window.showModal('Portal Masuk Admin',
      '<div style="display:flex;flex-direction:column;gap:16px">' +
      '  <div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,rgba(0,212,255,0.12),rgba(245,158,11,0.08));border:1px solid rgba(0,212,255,0.25)">' +
      '    <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#06b6d4,#0284c7);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 6px 18px rgba(6,182,212,0.35)">' + window.svgIcon('shield') + '</div>' +
      '    <div>' +
      '      <div style="font-size:15.5px;font-weight:800;letter-spacing:-0.01em">e-SURAT UMKM / e-Arsip BNI</div>' +
      '      <div style="font-size:12px;color:var(--text-muted);margin-top:2px">Autentikasi Terenkripsi &bull; RBAC &bull; Audit Trail</div>' +
      '    </div>' +
      '  </div>' +
      (isDemo
        ? '<div class="badge badge-info" style="padding:10px 12px;border-radius:10px;white-space:normal">Mode Demo Lokal Aktif. Pilih peran di bawah untuk mencoba langsung:</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '  <button class="btn btn-primary" data-demo-role="darurat">Demo Super Admin</button>' +
          '  <button class="btn btn-secondary" data-demo-role="admin">Demo Admin</button>' +
          '  <button class="btn btn-ghost" data-demo-role="staf">Demo Staf Admin</button>' +
          '  <button class="btn btn-ghost" data-demo-role="gudang">Demo Staf Gudang</button>' +
          '</div><hr style="border:0;border-top:1px solid var(--border);margin:2px 0">'
        : '') +
      '  <div class="field">' +
      '    <label style="font-size:12.5px;font-weight:600">Username</label>' +
      '    <div style="position:relative">' +
      '      <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:flex;pointer-events:none">' + window.svgIcon('user') + '</span>' +
      '      <input id="log-user" class="input" placeholder="Masukkan username Anda" autocomplete="username" style="padding-left:38px">' +
      '    </div>' +
      '  </div>' +
      '  <div class="field">' +
      '    <label style="font-size:12.5px;font-weight:600">Kata Sandi</label>' +
      '    <div style="position:relative">' +
      '      <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-muted);display:flex;pointer-events:none">' + window.svgIcon('lock') + '</span>' +
      '      <input id="log-pass" type="password" class="input" placeholder="Masukkan kata sandi" autocomplete="current-password" style="padding-left:38px;padding-right:42px">' +
      '      <button type="button" id="toggle-log-pass" aria-label="Lihat Kata Sandi" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:var(--text-muted);cursor:pointer;display:flex;padding:4px">' + window.svgIcon('eye') + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <button class="btn btn-primary" id="btn-login-submit" style="width:100%;min-height:44px;font-weight:700;font-size:14px;box-shadow:0 6px 20px rgba(0,212,255,0.28)">Masuk ke Dashboard &rarr;</button>' +
      '  <div style="text-align:center;font-size:11.5px;color:var(--text-muted)">Sesi otomatis terkunci setelah 15 menit tanpa aktivitas.</div>' +
      '</div>'
    );

    setTimeout(function () {
      document.querySelectorAll('[data-demo-role]').forEach(function (btn) {
        btn.onclick = function () { doLogin(btn.getAttribute('data-demo-role'), 'demo123'); };
      });
      var tog = document.getElementById('toggle-log-pass');
      var pwdIn = document.getElementById('log-pass');
      var usrIn = document.getElementById('log-user');
      if (tog && pwdIn) {
        tog.onclick = function () {
          pwdIn.type = pwdIn.type === 'password' ? 'text' : 'password';
        };
      }
      var sub = document.getElementById('btn-login-submit');
      function submitLogin() {
        doLogin(usrIn ? usrIn.value : '', pwdIn ? pwdIn.value : '');
      }
      if (sub) sub.onclick = submitLogin;
      [usrIn, pwdIn].forEach(function (el) {
        if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter') submitLogin(); });
      });
      if (usrIn) usrIn.focus();
    }, 30);
  }

  function doLogin(u, p) {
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

  window.renderPublicVerifyPage = function (initialPayload, initialKode) {
    var root = document.getElementById('app-root');
    var payloadStr = String(initialPayload || '').trim();
    var pParts = payloadStr.split('|');
    var kodeShow = String(initialKode || (pParts.length > 1 ? pParts[pParts.length - 1] : payloadStr)).slice(0, 10).toUpperCase();
    var isAuth = !!(window.Sesi && window.Sesi.token);
    root.innerHTML =
      '<main style="min-height:100vh;padding:28px 20px;max-width:760px;margin:0 auto">' +
      '  <button class="btn btn-ghost btn-sm" id="pv-back" style="margin-bottom:20px">&larr; ' + (isAuth ? 'Kembali ke Dashboard' : 'Kembali ke Beranda') + '</button>' +
      '  <div class="glass-card" style="padding:26px">' +
      '    <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">' +
      '      <div style="color:var(--accent);display:flex;align-items:center;justify-content:center;width:38px;height:38px;flex-shrink:0">' + window.svgIcon('qr') + '</div>' +
      '      <div>' +
      '        <h1 style="margin:0;font-size:1.35rem;font-weight:700">Verifikasi Keaslian Dokumen</h1>' +
      '        <p style="margin:3px 0 0;font-size:13px;color:var(--text-muted)">Privasi Terjaga &mdash; Hanya menampilkan 5 field identitas resmi</p>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:flex;gap:10px;margin-bottom:18px">' +
      '      <input id="pv-input" class="input" placeholder="Masukkan kode verifikasi atau nomor surat..." value="' + window.esc(kodeShow) + '">' +
      '      <button class="btn btn-primary" id="pv-check" style="min-width:100px">Periksa</button>' +
      '    </div>' +
      '    <div id="pv-result"></div>' +
      '  </div>' +
      '</main>';

    function doVerify(queryVal) {
      var box = document.getElementById('pv-result');
      var q = String(queryVal || '').trim();
      if (!q) { window.toast('Masukkan kode verifikasi atau nomor surat.', 'err'); return; }
      window.API.panggil('verifyQR', { qr_data: q }, { diam: true }).then(function (r) {
        if (!r || !r.valid) {
          box.innerHTML =
            '<div style="border:1px solid rgba(239,68,68,0.5);border-radius:12px;padding:18px;background:rgba(239,68,68,0.06)">' +
            '  <div style="margin-bottom:10px"><span style="display:inline-block;padding:4px 12px;border-radius:9999px;background:rgba(239,68,68,0.16);color:#f87171;border:1px solid rgba(239,68,68,0.45);font-size:11.5px;font-weight:700">TIDAK VALID</span></div>' +
            '  <p style="margin:0;font-size:13.5px;color:#fca5a5">' + window.esc((r && r.message) || 'Dokumen tidak ditemukan atau tanda tangan HMAC tidak cocok.') + '</p>' +
            '</div>';
          return;
        }
        var stLabel = String(r.status || 'TERBIT').toUpperCase();
        box.innerHTML =
          '<div style="border:1px solid #10b981;border-radius:12px;padding:18px;background:rgba(16,185,129,0.06)">' +
          '  <div style="margin-bottom:14px">' +
          '    <span style="display:inline-block;padding:4px 12px;border-radius:9999px;background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.45);font-size:11.5px;font-weight:700">VALID &amp; RESMI (' + window.esc(stLabel) + ')</span>' +
          '  </div>' +
          '  <div style="display:grid;gap:8px;font-size:13.5px">' +
          '    <div><span style="color:var(--text-muted)">1. Nomor Surat:</span> <strong style="font-family:monospace">' + window.esc(r.nomor) + '</strong></div>' +
          '    <div><span style="color:var(--text-muted)">2. Perihal:</span> <strong>' + window.esc(r.perihal || '-') + '</strong></div>' +
          '    <div><span style="color:var(--text-muted)">3. Kepada:</span> <strong>' + window.esc(r.tujuan || '-') + '</strong></div>' +
          '    <div><span style="color:var(--text-muted)">4. Tanggal Surat:</span> <strong>' + window.esc(window.fmtTgl(r.tanggal_terbit)) + '</strong></div>' +
          '    <div><span style="color:var(--text-muted)">5. Penandatangan:</span> <strong>' + window.esc(r.penerbit || '-') + '</strong></div>' +
          '  </div>' +
          '</div>';
      });
    }

    document.getElementById('pv-back').onclick = function () {
      try {
        history.replaceState(null, '', window.location.pathname + (isAuth ? '#/dashboard' : ''));
      } catch (e) {}
      window.App.renderAuthOrPublic();
    };
    document.getElementById('pv-check').onclick = function () {
      doVerify(document.getElementById('pv-input').value);
    };
    document.getElementById('pv-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') doVerify(document.getElementById('pv-input').value);
    });
    if (payloadStr || kodeShow) doVerify(payloadStr || kodeShow);
  };
})();
