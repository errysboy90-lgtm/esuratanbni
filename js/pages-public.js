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
      '        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:14px;margin-bottom:18px">' +
      '          <div style="display:flex;align-items:center;gap:8px"><span style="width:10px;height:10px;border-radius:9999px;background:#34d399"></span><span style="font-size:12px;font-weight:600;letter-spacing:0.06em;color:var(--cool-gray)">ARSIP DIGITAL TERENKRIPSI</span></div>' +
      '          <span style="font-size:11px;font-family:monospace;color:var(--gold);background:rgba(234,179,84,0.12);padding:4px 10px;border-radius:6px">HMAC-SHA256</span>' +
      '        </div>' +
      '        <div style="display:flex;flex-direction:column;gap:12px">' +
      '          <div style="padding:14px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:rgba(232,235,240,0.7)">Nomor Surat Atomik</div><div style="font-family:monospace;font-weight:600;color:#fff;margin-top:2px">SK-001/UMKM-BNI/XII/2026</div></div>' +
      '            <span style="padding:3px 10px;font-size:11px;font-weight:600;border-radius:6px;background:rgba(16,185,129,0.2);color:#6ee7b7;border:1px solid rgba(16,185,129,0.3)">Terverifikasi</span>' +
      '          </div>' +
      '          <div style="padding:14px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:rgba(232,235,240,0.7)">Surat Jalan Batch #48</div><div style="font-weight:600;color:#fff;margin-top:2px">120 Dokumen Pengadaan</div></div>' +
      '            <span style="font-size:12px;font-weight:600;color:var(--gold)">1-Klik Cetak</span>' +
      '          </div>' +
      '          <div style="padding:14px;border-radius:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">' +
      '            <div><div style="font-size:11px;color:rgba(232,235,240,0.7)">Sinkronisasi Audit Trail</div><div style="font-weight:600;color:#fff;margin-top:2px">20+ Google Sheets Aktif</div></div>' +
      '            <span style="font-size:11px;font-family:monospace;color:rgba(232,235,240,0.8)">Real-time</span>' +
      '          </div>' +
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
      '            <div class="lp-dl-row"><dt style="opacity:0.7">Tanggal Terbit</dt><dd style="margin:0;font-weight:600">2026-12-01</dd></div>' +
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
  };

  function runPublicVerify() {
    var val = (document.getElementById('pub-qr-input').value || '').trim();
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
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Tanggal Terbit</dt><dd style="margin:0;font-weight:600">' + window.esc(r.tanggal_terbit) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Perihal</dt><dd style="margin:0;font-weight:600">' + window.esc(r.perihal) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Penerbit</dt><dd style="margin:0;font-weight:600">' + window.esc(r.penerbit) + '</dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Status</dt><dd style="margin:0"><span style="padding:2px 10px;border-radius:4px;font-size:12px;font-weight:700;background:#d1fae5;color:#065f46">' + window.esc(r.status) + '</span></dd></div>' +
        '  <div class="lp-dl-row"><dt style="opacity:0.7">Masa Berlaku</dt><dd style="margin:0;font-weight:600">' + window.esc(r.expired_date || '-') + '</dd></div>' +
        '</dl>';
    }).catch(function (err) {
      window.toast(err.message, 'err');
    });
  }

  function openLoginModal() {
    var isDemo = window.API.isMock();
    window.showModal('Masuk ke Panel Admin e-SURAT BNI',
      '<div style="display:flex;flex-direction:column;gap:14px">' +
      (isDemo
        ? '<div class="badge badge-info" style="padding:10px 12px;border-radius:10px;white-space:normal">Mode Demo Lokal Aktif. Pilih peran di bawah untuk mencoba langsung:</div>' +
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
